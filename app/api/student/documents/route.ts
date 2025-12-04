import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET() {
    try {
        const docs = db.prepare('SELECT * FROM documents WHERE status = "APPROVED" ORDER BY created_at DESC').all()
        return NextResponse.json(docs)
    } catch (error) {
        console.error("Failed to fetch documents:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
