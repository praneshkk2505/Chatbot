"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

type FAQ = {
    id: string
    question: string
    answer: string
    category: string
}

export default function FAQsPage() {
    const router = useRouter()
    const [faqs, setFaqs] = useState<FAQ[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        fetchFAQs()
    }, [])

    const fetchFAQs = async () => {
        try {
            const res = await fetch("/api/student/faqs")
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

    const filteredFAQs = faqs.filter(
        (faq) =>
            faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
            faq.category.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const categories = Array.from(new Set(faqs.map((f) => f.category)))

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
                </div>

                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search FAQs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {loading ? (
                    <p>Loading FAQs...</p>
                ) : (
                    <div className="space-y-6">
                        {categories.map((category) => {
                            const categoryFAQs = filteredFAQs.filter((f) => f.category === category)
                            if (categoryFAQs.length === 0) return null

                            return (
                                <div key={category}>
                                    <h2 className="text-xl font-semibold mb-3 text-gray-700 dark:text-gray-300">
                                        {category}
                                    </h2>
                                    <div className="space-y-3">
                                        {categoryFAQs.map((faq) => (
                                            <Card key={faq.id}>
                                                <CardHeader>
                                                    <CardTitle className="text-base">{faq.question}</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {faq.answer}
                                                    </p>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                        {filteredFAQs.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No FAQs found.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
