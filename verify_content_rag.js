const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

async function runTest() {
    // 1. Insert Test Document
    const testTitle = "Test Scholarship 2025";
    const testContent = "The Platinum Scholarship awards $10,000 to students who have published a research paper.";
    const testId = 'test-doc-' + Date.now();

    console.log("Inserting test document...");
    try {
        db.prepare("INSERT INTO documents (id, title, url, content, status, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)").run(
            testId,
            testTitle,
            "http://example.com/test",
            testContent,
            "APPROVED",
            "TEST_SCRIPT"
        );
        console.log("Test document inserted.");
    } catch (e) {
        console.error("Error inserting document:", e);
        return;
    }

    // 2. Query Chatbot
    console.log("\nQuerying chatbot...");
    try {
        const response = await fetch('http://localhost:3001/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: "What are the requirements for the Platinum Scholarship?" })
        });

        const data = await response.json();
        console.log("Response:", data.response);

        if (data.response.includes("$10,000") || data.response.includes("research paper")) {
            console.log("\nSUCCESS: Chatbot answered based on content.");
        } else {
            console.log("\nFAILURE: Chatbot did not use the content.");
        }

    } catch (e) {
        console.error("Error querying chatbot:", e);
    } finally {
        // Cleanup
        console.log("\nCleaning up...");
        db.prepare("DELETE FROM documents WHERE id = ?").run(testId);
        console.log("Test document deleted.");
    }
}

runTest();
