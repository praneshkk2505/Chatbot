"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, Loader2, BookOpen } from "lucide-react"

type KnowledgeItem = {
    id: string
    title: string
    content: string
    created_at: string
}

export function KnowledgeBaseManager() {
    const [items, setItems] = useState<KnowledgeItem[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newItem, setNewItem] = useState<{ title: string; content: string; file: File | null }>({ title: "", content: "", file: null })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchItems()
    }, [])

    const fetchItems = async () => {
        try {
            const res = await fetch("/api/admin/knowledge-base")
            if (res.ok) {
                const data = await res.json()
                setItems(data)
            }
        } catch (error) {
            console.error("Failed to fetch knowledge base", error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const formData = new FormData()
            formData.append("title", newItem.title)
            formData.append("content", newItem.content)
            if (newItem.file) {
                formData.append("file", newItem.file)
            }

            const res = await fetch("/api/admin/knowledge-base", {
                method: "POST",
                body: formData,
            })

            if (res.ok) {
                const createdItem = await res.json()
                setItems([createdItem, ...items])
                setNewItem({ title: "", content: "", file: null })
                setIsDialogOpen(false)
            }
        } catch (error) {
            console.error("Failed to add item", error)
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeleteItem = async (id: string) => {
        if (!confirm("Are you sure you want to delete this item?")) return

        try {
            const res = await fetch(`/api/admin/knowledge-base?id=${id}`, {
                method: "DELETE",
            })

            if (res.ok) {
                setItems(items.filter((i) => i.id !== id))
            }
        } catch (error) {
            console.error("Failed to delete item", error)
        }
    }

    if (loading) return <div>Loading Knowledge Base...</div>

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Bot Answers ({items.length})</h2>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add Answer
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Bot Answer</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddItem} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Topic / Title</Label>
                                <Input
                                    id="title"
                                    value={newItem.title}
                                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                    placeholder="e.g., Scholarship Requirements"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="content">Content (Text Answer)</Label>
                                <Textarea
                                    id="content"
                                    className="min-h-[100px]"
                                    value={newItem.content}
                                    onChange={(e) => setNewItem({ ...newItem, content: e.target.value })}
                                    placeholder="Paste the detailed answer here..."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="file">Or Upload Document (PDF/DOCX/TXT)</Label>
                                <Input
                                    id="file"
                                    type="file"
                                    accept=".pdf,.docx,.txt"
                                    onChange={(e) => setNewItem({ ...newItem, file: e.target.files?.[0] || null })}
                                />
                                <p className="text-xs text-gray-500">Uploaded content will be appended to the text answer.</p>
                            </div>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save to Knowledge Base"}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {items.map((item) => (
                    <Card key={item.id}>
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <div className="flex items-center space-x-2">
                                <BookOpen className="h-5 w-5 text-purple-500" />
                                <CardTitle className="text-base font-medium">
                                    {item.title}
                                </CardTitle>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-700 hover:bg-red-100"
                                onClick={() => handleDeleteItem(item.id)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{item.content}</p>
                            <p className="text-xs text-gray-400 mt-2">Added: {new Date(item.created_at).toLocaleDateString()}</p>
                        </CardContent>
                    </Card>
                ))}
                {items.length === 0 && (
                    <div className="text-center text-gray-500 py-8">No knowledge items found. Add one to teach the bot.</div>
                )}
            </div>
        </div>
    )
}
