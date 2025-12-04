import { RAGService } from './lib/rag';
import dotenv from 'dotenv';

dotenv.config();

async function verifyLanguage() {
    console.log("Starting Language Verification...");

    try {
        // 1. Test English (Default)
        console.log("\n--- Testing English (Default) ---");
        const resEn = await RAGService.generateResponse("Hello, how are you?");
        console.log("Response (EN):", resEn.response);
        console.log("Intent Language:", resEn.intent.language);

        if (resEn.intent.language !== 'en') {
            console.error("FAILED: Expected language 'en', got", resEn.intent.language);
        } else {
            console.log("PASSED: English detected/used.");
        }

        // 2. Test Hindi (Forced)
        console.log("\n--- Testing Hindi (Forced) ---");
        const resHi = await RAGService.generateResponse("Hello, how are you?", [], 'hi');
        console.log("Response (HI):", resHi.response);
        console.log("Intent Language:", resHi.intent.language);

        if (resHi.intent.language !== 'hi') {
            console.error("FAILED: Expected language 'hi', got", resHi.intent.language);
        } else {
            console.log("PASSED: Hindi forced successfully.");
        }

        // 3. Test Tamil (Forced)
        console.log("\n--- Testing Tamil (Forced) ---");
        const resTa = await RAGService.generateResponse("What courses do you offer?", [], 'ta');
        console.log("Response (TA):", resTa.response);
        console.log("Intent Language:", resTa.intent.language);

        if (resTa.intent.language !== 'ta') {
            console.error("FAILED: Expected language 'ta', got", resTa.intent.language);
        } else {
            console.log("PASSED: Tamil forced successfully.");
        }

    } catch (error) {
        console.error("Verification Failed:", error);
    }
}

verifyLanguage();
