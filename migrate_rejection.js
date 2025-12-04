const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

try {
    console.log("Adding 'rejection_reason' column to documents table...");
    db.prepare("ALTER TABLE documents ADD COLUMN rejection_reason TEXT").run();
    console.log("'rejection_reason' column added.");
} catch (e) {
    console.log("'rejection_reason' column likely exists or error:", e.message);
}

console.log("Migration complete.");
