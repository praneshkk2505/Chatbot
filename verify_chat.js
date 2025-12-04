// const fetch = require('node-fetch'); // Native fetch in Node 20

async function testChat(message, userId = 'test-user') {
    console.log(`\n--- Testing: "${message}" ---`);
    try {
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        if (!response.ok) {
            console.error("Error:", response.status, response.statusText);
            const text = await response.text();
            console.error("Body:", text);
            return;
        }

        const data = await response.json();
        console.log("Response:", data.response);
        console.log("Intent:", data.intent);
    } catch (e) {
        console.error("Fetch Error:", e);
    }
}

async function runTests() {
    // 1. Greeting
    await testChat("Hello, how are you?");

    // 2. Admissions (Intent)
    await testChat("What are the admission requirements?");

    // 3. Multilingual (Spanish)
    await testChat("Hola, ¿cuáles son los requisitos de admisión?");

    // 4. Escalation
    await testChat("I want to speak to a human agent.");
}

runTests();
