const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Just to initialize, though we want to list.

        // There isn't a direct listModels method on the main class in some versions, 
        // but let's try to see if we can access the model manager or similar.
        // Actually, the SDK might not expose listModels easily in the high-level client.
        // Let's try a direct fetch using the API key if the SDK doesn't support it easily.

        console.log("Attempting to list models via API...");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`);
        const data = await response.json();

        if (data.error) {
            console.error("API Error:", data.error);
        } else {
            console.log("Available Models:");
            if (data.models) {
                data.models.forEach(m => {
                    console.log(`- ${m.name} (${m.supportedGenerationMethods.join(', ')})`);
                });
            } else {
                console.log("No models returned.", data);
            }
        }

    } catch (e) {
        console.error("Error listing models:", e);
    }
}

listModels();
