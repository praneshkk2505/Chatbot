"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, Upload, FileText, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

type Document = {
    id: string
    title: string
    url: string
    status: "PENDING" | "APPROVED" | "REJECTED"
    created_at: string
}

export default function UploadDocumentPage() {
    const router = useRouter()
    const { data: session } = useSession()
    const [documents, setDocuments] = useState<Document[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newDoc, setNewDoc] = useState({ title: "", file: null as File | null })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchMyDocuments()
    }, [])

    const fetchMyDocuments = async () => {
        try {
            const res = await fetch("/api/student/my-documents")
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setNewDoc({ ...newDoc, file: e.target.files[0] })
        }
    }

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newDoc.file) return

        setSubmitting(true)
        try {
            const formData = new FormData()
            formData.append("title", newDoc.title)
            formData.append("file", newDoc.file)

            const res = await fetch("/api/student/upload-document", {
                method: "POST",
                body: formData,
            })

            if (res.ok) {
                const createdDoc = await res.json()
                setDocuments([createdDoc, ...documents])
                setNewDoc({ title: "", file: null })
                setIsDialogOpen(false)
            } else {
                alert("Failed to upload document")
            }
        } catch (error) {
            console.error("Failed to upload document", error)
            alert("Error uploading document")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back
                        </Button>
                        <h1 className="text-3xl font-bold">My Documents</h1>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Upload className="mr-2 h-4 w-4" /> Upload Document
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Upload New Document</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleUpload} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Document Title</Label>
                                    <Input
                                        id="title"
                                        value={newDoc.title}
                                        onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                                        placeholder="e.g., Fee Receipt, ID Card"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="file">Select File</Label>
                                    <Input
                                        id="file"
                                        type="file"
                                        onChange={handleFileChange}
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                        required
                                    />
                                    <p className="text-xs text-gray-500">
                                        Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                                    </p>
                                </div>
                                {newDoc.file && (
                                    <p className="text-sm text-blue-600">
                                        Selected: {newDoc.file.name} ({(newDoc.file.size / 1024 / 1024).toFixed(2)} MB)
                                    </p>
                                )}
                                <Button type="submit" className="w-full" disabled={submitting || !newDoc.file}>
                                    {submitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Uploading...
                                        </>
                                    ) : (
                                        "Submit for Approval"
                                    )}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {loading ? (
                    <p>Loading documents...</p>
                ) : (
                    <div className="grid gap-4">
                        {documents.map((doc) => (
                            <Card key={doc.id}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                                    <div className="flex items-center space-x-3">
                                        <FileText className="h-6 w-6 text-blue-500" />
                                        <div>
                                            <CardTitle className="text-base">{doc.title}</CardTitle>
                                            <p className="text-xs text-gray-500">
                                                Submitted: {new Date(doc.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-xs px-3 py-1 rounded-full ${doc.status === "APPROVED"
                                                ? "bg-green-100 text-green-800"
                                                : doc.status === "REJECTED"
                                                    ? "bg-red-100 text-red-800"
                                                    : "bg-yellow-100 text-yellow-800"
                                            }`}
                                    >
                                        {doc.status}
                                    </span>
                                </CardHeader>
                                <CardContent>
                                    <a
                                        href={doc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-blue-600 hover:underline"
                                    >
                                        View Document →
                                    </a>
                                </CardContent>
                            </Card>
                        ))}
                        {documents.length === 0 && (
                            <p className="text-center text-gray-500 py-8">
                                No documents uploaded yet. Click "Upload Document" to submit one.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
