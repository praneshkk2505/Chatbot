import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import db from "@/lib/db"

export async function GET() {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const docs = db.prepare('SELECT * FROM documents ORDER BY created_at DESC').all()
        return NextResponse.json(docs)
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { title, url } = await req.json()
        const stmt = db.prepare('INSERT INTO documents (id, title, url, uploaded_by, status) VALUES (?, ?, ?, ?, ?)')
        const id = crypto.randomUUID()
        stmt.run(id, title, url, session.user.name || "ADMIN", "PENDING")

        return NextResponse.json({ id, title, url, uploaded_by: session.user.name, status: "PENDING", created_at: new Date().toISOString() })
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get("id")
        const { status, rejection_reason } = await req.json()

        if (!id || !status) {
            return NextResponse.json({ error: "ID and Status required" }, { status: 400 })
        }

        const stmt = db.prepare('UPDATE documents SET status = ?, rejection_reason = ? WHERE id = ?')
        stmt.run(status, rejection_reason || null, id)

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
