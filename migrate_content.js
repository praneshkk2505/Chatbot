const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

try {
    console.log("Adding 'content' column to documents table...");
    db.prepare("ALTER TABLE documents ADD COLUMN content TEXT").run();
    console.log("'content' column added.");
} catch (e) {
    console.log("'content' column likely exists or error:", e.message);
}
