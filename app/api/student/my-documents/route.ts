import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import db from "@/lib/db"

export async function GET() {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const docs = db.prepare(
            'SELECT * FROM documents WHERE uploaded_by = ? ORDER BY created_at DESC'
        ).all(session.user.name || session.user.id)

        return NextResponse.json(docs)
    } catch (error) {
        console.error("Failed to fetch documents:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
