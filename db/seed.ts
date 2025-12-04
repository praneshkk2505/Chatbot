import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'chatbot.db');
const db = new Database(dbPath);

function seed() {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        db.exec(schema);
        console.log('Database seeded successfully.');

    } catch (error) {
        console.error('Error seeding database:', error);
    } finally {
        db.close();
    }
}

seed();
