const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

try {
    const logs = db.prepare("SELECT query, response, created_at, intent FROM chat_logs ORDER BY created_at DESC LIMIT 5").all();
    console.log("Recent Chat Logs (Concise):");
    logs.forEach(log => {
        console.log(`[${log.created_at}] ${log.query} -> ${log.response.substring(0, 50)}... (Intent: ${log.intent})`);
    });
} catch (error) {
    console.error("Error querying chat_logs:", error);
}
