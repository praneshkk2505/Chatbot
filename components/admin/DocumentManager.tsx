"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Loader2, Check, X, FileText } from "lucide-react"

type Document = {
    id: string
    title: string
    url: string
    status: "PENDING" | "APPROVED" | "REJECTED"
    uploaded_by: string
    created_at: string
}

export function DocumentManager() {
    const [documents, setDocuments] = useState<Document[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newDoc, setNewDoc] = useState({ title: "", url: "" })
    const [submitting, setSubmitting] = useState(false)

    const [rejectDialog, setRejectDialog] = useState<{ isOpen: boolean; docId: string | null; reason: string }>({
        isOpen: false,
        docId: null,
        reason: ""
    })

    useEffect(() => {
        fetchDocuments()
    }, [])

    const fetchDocuments = async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch("/api/admin/documents")
            if (res.status === 401) {
                setError("Unauthorized. Please login as admin.")
                return
            }
            if (res.ok) {
                const data = await res.json()
                setDocuments(data)
            } else {
                setError("Failed to fetch documents")
            }
        } catch (error) {
            console.error("Failed to fetch documents", error)
            setError("Network error. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const res = await fetch("/api/admin/documents", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newDoc),
            })

            if (res.ok) {
                const createdDoc = await res.json()
                setDocuments([createdDoc, ...documents])
                setNewDoc({ title: "", url: "" })
                setIsDialogOpen(false)
            }
        } catch (error) {
            console.error("Failed to upload document", error)
        } finally {
            setSubmitting(false)
        }
    }

    const handleStatusChange = async (id: string, status: "APPROVED" | "REJECTED", reason?: string) => {
        try {
            const res = await fetch(`/api/admin/documents?id=${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status, rejection_reason: reason }),
            })

            if (res.ok) {
                setDocuments(documents.map((d) => (d.id === id ? { ...d, status } : d)))
                if (status === "REJECTED") {
                    setRejectDialog({ isOpen: false, docId: null, reason: "" })
                }
            }
        } catch (error) {
            console.error("Failed to update status", error)
        }
    }

    const openRejectDialog = (id: string) => {
        setRejectDialog({ isOpen: true, docId: id, reason: "" })
    }

    if (loading) return <div>Loading Documents...</div>
    if (error) return (
        <div className="space-y-4">
            <div className="text-red-600 bg-red-50 p-4 rounded">
                {error}
            </div>
            <Button onClick={fetchDocuments}>Retry</Button>
        </div>
    )

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Manage Documents ({documents.length})</h2>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={fetchDocuments}>
                        Refresh
                    </Button>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" /> Upload Document
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Upload New Document</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleUpload} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        value={newDoc.title}
                                        onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="url">Document URL</Label>
                                    <Input
                                        id="url"
                                        value={newDoc.url}
                                        onChange={(e) => setNewDoc({ ...newDoc, url: e.target.value })}
                                        placeholder="https://example.com/doc.pdf"
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full" disabled={submitting}>
                                    {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Upload"}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Dialog open={rejectDialog.isOpen} onOpenChange={(open) => !open && setRejectDialog(prev => ({ ...prev, isOpen: false }))}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Document</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="reason">Reason for Rejection</Label>
                            <Input
                                id="reason"
                                value={rejectDialog.reason}
                                onChange={(e) => setRejectDialog(prev => ({ ...prev, reason: e.target.value }))}
                                placeholder="Enter reason..."
                            />
                        </div>
                        <Button
                            variant="destructive"
                            className="w-full"
                            onClick={() => rejectDialog.docId && handleStatusChange(rejectDialog.docId, "REJECTED", rejectDialog.reason)}
                            disabled={!rejectDialog.reason.trim()}
                        >
                            Confirm Rejection
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>


            <div className="grid gap-4">
                {documents.map((doc) => (
                    <Card key={doc.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="flex items-center space-x-2">
                                <FileText className="h-5 w-5 text-blue-500" />
                                <CardTitle className="text-base font-medium">
                                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {doc.title}
                                    </a>
                                </CardTitle>
                            </div>
                            <div className="flex items-center space-x-2">
                                {doc.status === "PENDING" && (
                                    <>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-green-600 border-green-200 hover:bg-green-50"
                                            onClick={() => handleStatusChange(doc.id, "APPROVED")}
                                        >
                                            <Check className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-red-600 border-red-200 hover:bg-red-50"
                                            onClick={() => openRejectDialog(doc.id)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </>
                                )}
                                <span
                                    className={`text-xs px-2 py-1 rounded ${doc.status === "APPROVED"
                                        ? "bg-green-100 text-green-800"
                                        : doc.status === "REJECTED"
                                            ? "bg-red-100 text-red-800"
                                            : "bg-yellow-100 text-yellow-800"
                                        }`}
                                >
                                    {doc.status}
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-gray-500">Uploaded by: {doc.uploaded_by}</p>
                            <p className="text-xs text-gray-400">{new Date(doc.created_at).toLocaleDateString()}</p>
                        </CardContent>
                    </Card>
                ))}
                {documents.length === 0 && (
                    <div className="text-center text-gray-500 py-8">No documents found.</div>
                )}
            </div>
        </div >
    )
}
