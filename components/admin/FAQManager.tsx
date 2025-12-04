"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, Loader2 } from "lucide-react"

type FAQ = {
    id: string
    question: string
    answer: string
    category: string
}

export function FAQManager() {
    const [faqs, setFaqs] = useState<FAQ[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newFaq, setNewFaq] = useState({ question: "", answer: "", category: "" })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchFaqs()
    }, [])

    const fetchFaqs = async () => {
        try {
            const res = await fetch("/api/admin/faqs")
            if (res.status === 401) {
                console.error("Unauthorized access to FAQs")
                return
            }
            if (res.ok) {
                const data = await res.json()
                setFaqs(data)
            }
        } catch (error) {
            console.error("Failed to fetch FAQs", error)
        } finally {
            setLoading(false)
        }
    }

    const handleAddFaq = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const res = await fetch("/api/admin/faqs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newFaq),
            })

            if (res.ok) {
                const createdFaq = await res.json()
                setFaqs([createdFaq, ...faqs])
                setNewFaq({ question: "", answer: "", category: "" })
                setIsDialogOpen(false)
            }
        } catch (error) {
            console.error("Failed to add FAQ", error)
        } finally {
            setSubmitting(false)
        }
    }

    const handleDeleteFaq = async (id: string) => {
        if (!confirm("Are you sure you want to delete this FAQ?")) return

        try {
            const res = await fetch(`/api/admin/faqs?id=${id}`, {
                method: "DELETE",
            })

            if (res.ok) {
                setFaqs(faqs.filter((f) => f.id !== id))
            }
        } catch (error) {
            console.error("Failed to delete FAQ", error)
        }
    }

    if (loading) return <div>Loading FAQs...</div>

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Manage FAQs</h2>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Add FAQ
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New FAQ</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddFaq} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="question">Question</Label>
                                <Input
                                    id="question"
                                    value={newFaq.question}
                                    onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="answer">Answer</Label>
                                <Textarea
                                    id="answer"
                                    value={newFaq.answer}
                                    onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Input
                                    id="category"
                                    value={newFaq.category}
                                    onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                                    placeholder="e.g., Fees, Admissions"
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save FAQ"}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4">
                {faqs.map((faq) => (
                    <Card key={faq.id}>
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <CardTitle className="text-base font-medium">
                                {faq.question}
                            </CardTitle>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:text-red-700 hover:bg-red-100"
                                onClick={() => handleDeleteFaq(faq.id)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{faq.answer}</p>
                            {faq.category && (
                                <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                    {faq.category}
                                </span>
                            )}
                        </CardContent>
                    </Card>
                ))}
                {faqs.length === 0 && (
                    <div className="text-center text-gray-500 py-8">No FAQs found. Add one to get started.</div>
                )}
            </div>
        </div>
    )
}
