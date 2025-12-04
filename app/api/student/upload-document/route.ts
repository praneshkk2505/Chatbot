import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import db from "@/lib/db"
import { writeFile } from "fs/promises"
import path from "path"

export async function POST(req: Request) {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const formData = await req.formData()
        const title = formData.get("title") as string
        const file = formData.get("file") as File

        if (!title || !file) {
            return NextResponse.json({ error: "Title and file are required" }, { status: 400 })
        }

        // Check file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
            return NextResponse.json({ error: "File size must be less than 10MB" }, { status: 400 })
        }

        // Generate unique filename
        const timestamp = Date.now()
        const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
        const filename = `${timestamp}-${originalName}`

        // Save file to public/uploads
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const filepath = path.join(process.cwd(), 'public', 'uploads', filename)
        await writeFile(filepath, buffer)

        // Save to database
        const url = `/uploads/${filename}`
        const stmt = db.prepare('INSERT INTO documents (id, title, url, uploaded_by, status) VALUES (?, ?, ?, ?, ?)')
        const id = crypto.randomUUID()
        stmt.run(id, title, url, session.user.name || session.user.id, "PENDING")

        return NextResponse.json({
            id,
            title,
            url,
            uploaded_by: session.user.name,
            status: "PENDING",
            created_at: new Date().toISOString()
        })
    } catch (error) {
        console.error("Failed to upload document:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
