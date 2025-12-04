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
        const items = db.prepare('SELECT * FROM knowledge_base ORDER BY created_at DESC').all()
        return NextResponse.json(items)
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
        const formData = await req.formData()
        const title = formData.get("title") as string
        const content = formData.get("content") as string
        const file = formData.get("file") as File | null

        if (!title) {
            return NextResponse.json({ error: "Title is required" }, { status: 400 })
        }

        let finalContent = content || ""

        if (file) {
            const buffer = Buffer.from(await file.arrayBuffer())

            if (file.type === "application/pdf") {
                console.log("Importing pdfjs-dist...")

                // Polyfill DOMMatrix for Node.js environment
                if (!global.DOMMatrix) {
                    // @ts-ignore
                    global.DOMMatrix = class DOMMatrix {
                        a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
                        constructor() { }
                        toString() { return "matrix(1, 0, 0, 1, 0, 0)"; }
                    }
                }

                // @ts-ignore
                const pdfjs = await import("pdfjs-dist/legacy/build/pdf.js")

                // Point to the worker file in node_modules
                const path = await import("path")
                const url = await import("url")
                const workerPath = path.join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.js")
                pdfjs.GlobalWorkerOptions.workerSrc = url.pathToFileURL(workerPath).href

                const loadingTask = pdfjs.getDocument({
                    data: new Uint8Array(buffer),
                    useSystemFonts: true,
                    disableFontFace: true,
                })

                const pdfDocument = await loadingTask.promise
                console.log(`PDF loaded. Pages: ${pdfDocument.numPages}`)

                let fullText = ""
                for (let i = 1; i <= pdfDocument.numPages; i++) {
                    const page = await pdfDocument.getPage(i)
                    const textContent = await page.getTextContent()
                    const pageText = textContent.items
                        // @ts-ignore
                        .map((item) => item.str)
                        .join(" ")
                    fullText += pageText + "\n"
                }

                console.log(`Extracted text length: ${fullText.length}`)
                console.log(`First 100 chars: ${fullText.substring(0, 100)}`)

                if (!fullText.trim()) {
                    console.log("Text extraction failed. Attempting OCR...")

                    try {
                        const Tesseract = await import("tesseract.js")
                        const PImage = await import("pureimage")

                        // Define a canvas factory for pdfjs using pureimage
                        const canvasFactory = {
                            create: function (width: number, height: number) {
                                return PImage.make(width, height)
                            },
                            reset: function (canvasAndContext: any, width: number, height: number) {
                                canvasAndContext.canvas.width = width
                                canvasAndContext.canvas.height = height
                            },
                            destroy: function (canvasAndContext: any) {
                                // No cleanup needed for pureimage
                            }
                        }

                        let ocrText = ""
                        for (let i = 1; i <= pdfDocument.numPages; i++) {
                            console.log(`OCR processing page ${i}/${pdfDocument.numPages}...`)
                            const page = await pdfDocument.getPage(i)
                            const viewport = page.getViewport({ scale: 1.0 })

                            // Create pureimage canvas
                            const canvas = PImage.make(viewport.width, viewport.height)
                            const context = canvas.getContext('2d')

                            await page.render({
                                canvasContext: context,
                                viewport: viewport,
                                canvasFactory: canvasFactory
                            }).promise

                            // Convert canvas to buffer (PNG)
                            const stream = new (await import("stream")).PassThrough()
                            await PImage.encodePNGToStream(canvas, stream)
                            const chunks: Buffer[] = []
                            for await (const chunk of stream) {
                                chunks.push(Buffer.from(chunk))
                            }
                            const imageBuffer = Buffer.concat(chunks)

                            // Run Tesseract
                            const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng')
                            ocrText += text + "\n"
                        }

                        if (!ocrText.trim()) {
                            return NextResponse.json({ error: "OCR failed to extract text. The document might be unclear or empty." }, { status: 400 })
                        }

                        console.log("OCR successful. Text length:", ocrText.length)
                        fullText = ocrText

                    } catch (ocrError) {
                        console.error("OCR Error:", ocrError)
                        return NextResponse.json({ error: "Failed to perform OCR on this document." }, { status: 500 })
                    }
                }

                finalContent += "\n\n" + fullText
            } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
                const mammoth = (await import("mammoth"))
                const result = await mammoth.extractRawText({ buffer })
                finalContent += "\n\n" + result.value
            } else if (file.type === "text/plain") {
                finalContent += "\n\n" + buffer.toString("utf-8")
            }
        }

        if (!finalContent.trim()) {
            return NextResponse.json({ error: "Content or file is required" }, { status: 400 })
        }

        const stmt = db.prepare('INSERT INTO knowledge_base (id, title, content) VALUES (?, ?, ?)')
        const id = crypto.randomUUID()
        stmt.run(id, title, finalContent.trim())

        return NextResponse.json({ id, title, content: finalContent.trim(), created_at: new Date().toISOString() })
    } catch (error) {
        console.error("Error adding knowledge base item:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions)
    if (session?.user?.role !== "ADMIN") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get("id")

        if (!id) {
            return NextResponse.json({ error: "ID required" }, { status: 400 })
        }

        const stmt = db.prepare('DELETE FROM knowledge_base WHERE id = ?')
        stmt.run(id)

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
