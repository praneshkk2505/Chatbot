import { Embeddings } from "@langchain/core/embeddings";
import { Document } from "@langchain/core/documents";

export class SimpleVectorStore {
    documents: Document[] = [];
    vectors: number[][] = [];
    embeddings: Embeddings;

    constructor(embeddings: Embeddings) {
        this.embeddings = embeddings;
    }

    async addDocuments(documents: Document[]) {
        this.documents.push(...documents);
        const texts = documents.map(d => d.pageContent);
        const newVectors = await this.embeddings.embedDocuments(texts);
        this.vectors.push(...newVectors);
    }

    async similaritySearch(query: string, k: number = 3): Promise<Document[]> {
        const queryVector = await this.embeddings.embedQuery(query);

        const scores = this.vectors.map((vector, index) => ({
            index,
            score: this.cosineSimilarity(queryVector, vector)
        }));

        scores.sort((a, b) => b.score - a.score);

        return scores.slice(0, k).map(s => this.documents[s.index]);
    }

    private cosineSimilarity(a: number[], b: number[]): number {
        let dotProduct = 0;
        let normA = 0;
        let normB = 0;
        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    static async fromDocuments(documents: Document[], embeddings: Embeddings): Promise<SimpleVectorStore> {
        const store = new SimpleVectorStore(embeddings);
        await store.addDocuments(documents);
        return store;
    }
}
