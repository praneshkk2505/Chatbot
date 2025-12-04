"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlusCircle, FileText, MessageSquare, Activity } from "lucide-react"
import { FAQManager } from "@/components/admin/FAQManager"
import { LogViewer } from "@/components/admin/LogViewer"

import { KnowledgeBaseManager } from "@/components/admin/KnowledgeBaseManager"
import { DocumentManager } from "@/components/admin/DocumentManager"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function AdminDashboard() {
    const { data: session, status } = useSession()
    const router = useRouter()

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/api/auth/signin")
        }
    }, [status, router])

    if (status === "loading") {
        return <div className="p-6">Loading...</div>
    }

    if (!session || session.user?.role !== "ADMIN") {
        return (
            <div className="container mx-auto p-6 text-center">
                <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
                <p>You do not have permission to view this page.</p>
                <Button className="mt-4" onClick={() => router.push("/")}>Go Home</Button>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6">
            <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

            <Tabs defaultValue="faqs" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-8">
                    <TabsTrigger value="faqs">FAQs</TabsTrigger>
                    <TabsTrigger value="knowledge-base">Bot Answers</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="logs">Activity Logs</TabsTrigger>
                </TabsList>

                <TabsContent value="faqs">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Frequently Asked Questions</CardTitle>
                                <CardDescription>Manage the knowledge base for the chatbot.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <FAQManager />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="knowledge-base">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Bot Knowledge Base</CardTitle>
                                <CardDescription>Teach the bot with detailed answers.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <KnowledgeBaseManager />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="documents">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Document Management</CardTitle>
                                <CardDescription>Upload and approve documents.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <DocumentManager />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="logs">
                    <LogViewer />
                </TabsContent>
            </Tabs>
        </div>
    )
}
