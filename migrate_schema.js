const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

try {
    console.log("Adding 'intent' column...");
    db.prepare("ALTER TABLE chat_logs ADD COLUMN intent TEXT").run();
    console.log("'intent' column added.");
} catch (e) {
    console.log("'intent' column likely exists or error:", e.message);
}

try {
    console.log("Adding 'is_escalated' column...");
    db.prepare("ALTER TABLE chat_logs ADD COLUMN is_escalated INTEGER DEFAULT 0").run();
    console.log("'is_escalated' column added.");
} catch (e) {
    console.log("'is_escalated' column likely exists or error:", e.message);
}

console.log("Migration complete.");
