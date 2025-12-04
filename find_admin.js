const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

try {
    const admin = db.prepare("SELECT * FROM users WHERE role = 'ADMIN'").get();
    if (admin) {
        console.log("Admin User Found:");
        console.log(`Admission No: ${admin.admission_no}`);
        console.log(`DOB: ${admin.dob}`);
    } else {
        console.log("No admin user found.");
    }
} catch (error) {
    console.error("Error querying users:", error);
}
