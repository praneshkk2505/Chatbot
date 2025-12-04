import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import db from "@/lib/db"
import { RAGService } from "@/lib/rag"
import { ChatMessage } from "@/lib/types"

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)

    try {
        const { message, language } = await req.json()
        if (!message) {
            return NextResponse.json({ error: "Message is required" }, { status: 400 })
        }

        const userId = session?.user?.id || "anonymous"
        console.log(`Processing chat request for user: ${userId}`);

        // 1. Fetch Conversation History
        console.log("Fetching history...");
        const historyRows = db.prepare('SELECT query, response FROM chat_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(userId) as { query: string; response: string }[];
        console.log(`Fetched ${historyRows.length} history items.`);

        const history: ChatMessage[] = [];
        historyRows.reverse().forEach(row => {
            history.push({ role: 'user', content: row.query });
            history.push({ role: 'assistant', content: row.response });
        });

        // 2. Use RAG Service to generate response
        console.log("Calling RAG Service...");
        const { response: responseText, intent } = await RAGService.generateResponse(message, history, language)
        console.log("RAG Service returned response.");

        // 3. Log Interaction
        try {
            const stmt = db.prepare('INSERT INTO chat_logs (id, user_id, query, response, language, intent, is_escalated) VALUES (?, ?, ?, ?, ?, ?, ?)')
            stmt.run(
                crypto.randomUUID(),
                userId,
                message,
                responseText,
                intent.language,
                JSON.stringify(intent),
                intent.type === 'ESCALATION' ? 1 : 0
            )
        } catch (dbError) {
            console.warn("Could not log intent/escalation, likely schema mismatch. Logging basic info.", dbError);
            const stmt = db.prepare('INSERT INTO chat_logs (id, user_id, query, response, language) VALUES (?, ?, ?, ?, ?)')
            stmt.run(
                crypto.randomUUID(),
                userId,
                message,
                responseText,
                intent.language
            )
        }

        return NextResponse.json({ response: responseText, intent: intent })
    } catch (error) {
        console.error("Chat API Error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
