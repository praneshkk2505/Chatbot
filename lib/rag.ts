import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { SimpleVectorStore } from "./vector-store";
import { Document } from "@langchain/core/documents";
import db from "@/lib/db";
import { Intent, ChatMessage } from "./types";

// Initialize Gemini Model
const model = new ChatGoogleGenerativeAI({
    model: "gemini-flash-latest",
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0.3,
});

// Initialize Embeddings
const embeddings = new GoogleGenerativeAIEmbeddings({
    model: "text-embedding-004",
    apiKey: process.env.GOOGLE_API_KEY,
});

// Vector Store (In-Memory for now, re-initialized on server start)
let vectorStore: SimpleVectorStore | null = null;

const initializeVectorStore = async () => {
    if (vectorStore) return vectorStore;

    console.log("Initializing Vector Store...");
    let faqs: { question: string; answer: string; category: string }[] = [];
    let kbItems: { title: string; content: string }[] = [];

    try {
        console.log("Fetching FAQs...");
        faqs = db.prepare('SELECT question, answer, category FROM faqs').all() as { question: string; answer: string; category: string }[];
        console.log(`Fetched ${faqs.length} FAQs.`);

        console.log("Fetching Knowledge Base...");
        kbItems = db.prepare("SELECT title, content FROM knowledge_base").all() as { title: string; content: string }[];
        console.log(`Fetched ${kbItems.length} Knowledge Base Items.`);

    } catch (e) {
        console.error("Error initializing vector store DB:", e);
        throw e;
    }

    const documents: Document[] = [];

    faqs.forEach(faq => {
        documents.push(new Document({
            pageContent: `Q: ${faq.question}\nA: ${faq.answer}`,
            metadata: { type: 'faq', category: faq.category }
        }));
    });

    kbItems.forEach(item => {
        documents.push(new Document({
            pageContent: `Topic: ${item.title}\nContent: ${item.content}`,
            metadata: { type: 'knowledge_base', title: item.title }
        }));
    });

    if (documents.length > 0) {
        vectorStore = await SimpleVectorStore.fromDocuments(documents, embeddings);
    } else {
        // Create an empty store if no docs
        vectorStore = new SimpleVectorStore(embeddings);
    }
    console.log("Vector Store Initialized.");
    return vectorStore;
};

// NLU Prompt for Intent and Language Detection
const nluTemplate = `
Analyze the following user query and extract:
1. type (Choose from: ADMISSIONS, TUITION, COURSE_CATALOG, ACADEMIC_CALENDAR, STUDENT_SERVICES, CAMPUS_FACILITIES, SCHOLARSHIP, CONTACT, ENROLLMENT, GRADES, GRADUATION, EVENTS, GREETING, ESCALATION, UNKNOWN)
2. language (ISO 639-1 code, e.g., 'en', 'es', 'fr', 'hi')
3. entities (Key-value pairs of important information)
4. confidence (number between 0 and 1)

Output JSON only.

User Query: {query}
`;

const nluPrompt = PromptTemplate.fromTemplate(nluTemplate);

// Response Generation Prompt
const responseTemplate = `
You are an intelligent college assistant chatbot. 
Your goal is to assist students, teachers, and parents with accurate information.

Context:
{context}

Conversation History:
{history}

User Query: {question}
Detected Intent: {intent}
Target Language: {language}

Instructions:
1. Answer the user's question based strictly on the provided Context.
2. If the answer is not in the context, politely say you don't have that information and suggest contacting administration.
3. If the intent is GREETING, respond politely and ask how you can help.
4. If the intent is ESCALATION, acknowledge the request and provide contact details for human support (e.g., support@college.edu or +1-555-0123).
5. RESPOND IN THE TARGET LANGUAGE ({language}).
6. Maintain a helpful and professional tone.

Answer:
`;

const responsePrompt = PromptTemplate.fromTemplate(responseTemplate);

export class RAGService {
    static async generateResponse(question: string, history: ChatMessage[] = [], forcedLanguage?: string): Promise<{ response: string; intent: Intent }> {
        try {
            // 1. Initialize Vector Store (Lazy Load)
            const store = await initializeVectorStore();

            // 2. NLU: Detect Intent and Language
            const nluChain = RunnableSequence.from([
                nluPrompt,
                model,
                new StringOutputParser(),
            ]);

            const nluResultRaw = await nluChain.invoke({ query: question });
            let nluResult: Intent;
            try {
                // Clean up markdown code blocks if present
                const cleanJson = nluResultRaw.replace(/```json/g, '').replace(/```/g, '').trim();
                const parsed = JSON.parse(cleanJson);

                // Normalize to Intent interface
                nluResult = {
                    type: parsed.type || parsed.intent || parsed.Intent || 'UNKNOWN',
                    language: forcedLanguage || parsed.language || parsed.Language || 'en',
                    confidence: parsed.confidence || 0.8,
                    entities: parsed.entities || parsed.Entities || {}
                };
            } catch (e) {
                console.error("NLU Parse Error:", e);
                nluResult = { type: 'UNKNOWN', confidence: 0, language: 'en' };
            }

            console.log("NLU Result:", nluResult);

            // 3. Vector Search (if not Greeting/Escalation/Unknown)
            let relevantDocs: Document[] = [];
            if (!['GREETING', 'ESCALATION'].includes(nluResult.type) && store) {
                // Search in English (translate query if needed? For now, we rely on embeddings being somewhat multilingual or the query being simple)
                // Ideally, we translate query to English for search if content is English.
                // But Gemini embeddings are multilingual. Let's try direct search first.
                relevantDocs = await store.similaritySearch(question, 3);
            }

            const contextText = relevantDocs.map(d => d.pageContent).join("\n\n");

            // Format history
            const historyText = history.slice(-5).map(m => `${m.role}: ${m.content}`).join("\n");

            // 4. Generate Response
            const responseChain = RunnableSequence.from([
                responsePrompt,
                model,
                new StringOutputParser(),
            ]);

            const response = await responseChain.invoke({
                question: question,
                context: contextText,
                history: historyText,
                intent: nluResult.type,
                language: nluResult.language,
            });

            return { response, intent: nluResult };

        } catch (error) {
            console.error("RAG Error:", error);
            return {
                response: "I'm having trouble processing your request right now. Please try again.",
                intent: { type: 'UNKNOWN', confidence: 0, language: 'en' }
            };
        }
    }
}
