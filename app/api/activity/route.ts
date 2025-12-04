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
        const logs = db.prepare(
            'SELECT query, response, created_at, intent, is_escalated FROM chat_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 5'
        ).all(session.user.id)

        return NextResponse.json(logs)
    } catch (error) {
        console.error("Failed to fetch activity:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
