const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

async function runTest() {
    const kbId = 'test-kb-' + Date.now();
    const docId = 'test-doc-' + Date.now();

    try {
        // 1. Insert into Knowledge Base (Should be answered)
        console.log("Inserting into Knowledge Base...");
        const kbContent = "The Diamond Scholarship awards $20,000 to students with perfect attendance.";
        db.prepare("INSERT INTO knowledge_base (id, title, content) VALUES (?, ?, ?)").run(
            kbId,
            "Diamond Scholarship",
            kbContent
        );

        // 2. Insert into Documents (Should NOT be answered)
        console.log("Inserting into Documents...");
        const docTitle = "Secret Grant";
        // Note: Documents table no longer has content column, so we just check if title/url is ignored
        db.prepare("INSERT INTO documents (id, title, url, uploaded_by, status) VALUES (?, ?, ?, ?, ?)").run(
            docId,
            docTitle,
            "http://example.com/secret",
            "TEST",
            "APPROVED"
        );

        // 3. Query Chatbot for KB Item
        console.log("\nQuerying for KB Item (Diamond Scholarship)...");
        const res1 = await fetch('http://localhost:3001/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: "What is the Diamond Scholarship?" })
        });
        const data1 = await res1.json();
        console.log("Response 1:", data1.response);

        if (data1.response.includes("$20,000") || data1.response.includes("attendance")) {
            console.log("SUCCESS: Chatbot answered from Knowledge Base.");
        } else {
            console.log("FAILURE: Chatbot missed Knowledge Base item.");
        }

        // 4. Query Chatbot for Document Item
        console.log("\nQuerying for Document Item (Secret Grant)...");
        const res2 = await fetch('http://localhost:3001/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: "Tell me about the Secret Grant." })
        });
        const data2 = await res2.json();
        console.log("Response 2:", data2.response);

        if (!data2.response.includes("http://example.com/secret")) {
            console.log("SUCCESS: Chatbot ignored Document item (as expected).");
        } else {
            console.log("FAILURE: Chatbot answered from Documents.");
        }

    } catch (e) {
        console.error("Error running test:", e);
    } finally {
        // Cleanup
        console.log("\nCleaning up...");
        db.prepare("DELETE FROM knowledge_base WHERE id = ?").run(kbId);
        db.prepare("DELETE FROM documents WHERE id = ?").run(docId);
        console.log("Test items deleted.");
    }
}

runTest();
