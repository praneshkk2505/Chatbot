import { NextResponse } from "next/server"
import db from "@/lib/db"

export async function GET() {
    try {
        const faqs = db.prepare('SELECT * FROM faqs ORDER BY category, created_at DESC').all()
        return NextResponse.json(faqs)
    } catch (error) {
        console.error("Failed to fetch FAQs:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
