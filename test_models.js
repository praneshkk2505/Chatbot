const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
require('dotenv').config();

const fs = require('fs');

async function log(message) {
    console.log(message);
    fs.appendFileSync('model_test_results.txt', message + '\n');
}

async function testModel(modelName) {
    await log(`Testing ${modelName}...`);
    try {
        const model = new ChatGoogleGenerativeAI({
            model: modelName,
            apiKey: process.env.GOOGLE_API_KEY,
        });
        await model.invoke("Hi");
        await log(`SUCCESS: ${modelName}`);
    } catch (e) {
        await log(`FAIL: ${modelName} - ${e.message.split('\n')[0]}`);
    }
}

async function run() {
    fs.writeFileSync('model_test_results.txt', ''); // Clear file

    await testModel("gemini-1.5-flash-latest");
    await testModel("models/gemini-1.5-flash-latest");
    await testModel("gemini-1.5-pro-latest");

    // Test v1 explicitly
    await log("Testing gemini-pro with v1...");
    try {
        const model = new ChatGoogleGenerativeAI({
            model: "gemini-pro",
            apiKey: process.env.GOOGLE_API_KEY,
            apiVersion: "v1"
        });
        await model.invoke("Hi");
        await log("SUCCESS: gemini-pro (v1)");
    } catch (e) {
        await log(`FAIL: gemini-pro (v1) - ${e.message.split('\n')[0]}`);
    }
}

run();
