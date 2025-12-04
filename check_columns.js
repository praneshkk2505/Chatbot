const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

console.log("FAQs columns:", db.prepare("PRAGMA table_info(faqs)").all());
console.log("Documents columns:", db.prepare("PRAGMA table_info(documents)").all());
console.log("ChatLogs columns:", db.prepare("PRAGMA table_info(chat_logs)").all());
