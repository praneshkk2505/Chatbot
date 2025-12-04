"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, ArrowLeft, ExternalLink } from "lucide-react"
import { useRouter } from "next/navigation"

type Document = {
    id: string
    title: string
    url: string
    uploaded_by: string
    created_at: string
}

export default function DocumentsPage() {
    const router = useRouter()
    const [documents, setDocuments] = useState<Document[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDocuments()
    }, [])

    const fetchDocuments = async () => {
        try {
            const res = await fetch("/api/student/documents")
            if (res.ok) {
                const data = await res.json()
                setDocuments(data)
            }
        } catch (error) {
            console.error("Failed to fetch documents", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <h1 className="text-3xl font-bold">Documents</h1>
                </div>

                {loading ? (
                    <p>Loading documents...</p>
                ) : (
                    <div className="grid gap-4">
                        {documents.map((doc) => (
                            <Card key={doc.id} className="hover:shadow-lg transition-shadow">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                                    <div className="flex items-center space-x-3">
                                        <FileText className="h-6 w-6 text-blue-500" />
                                        <CardTitle className="text-base">{doc.title}</CardTitle>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => window.open(doc.url, "_blank")}
                                    >
                                        <ExternalLink className="h-4 w-4 mr-2" />
                                        Open
                                    </Button>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-gray-500">
                                        Uploaded by: {doc.uploaded_by} •{" "}
                                        {new Date(doc.created_at).toLocaleDateString()}
                                    </p>
                                    {/* @ts-ignore */}
                                    {doc.rejection_reason && (
                                        <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                                            <strong>Rejection Reason:</strong> {doc.rejection_reason}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                        {documents.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No documents available.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
