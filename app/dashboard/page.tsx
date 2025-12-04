"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, MessageSquare, HelpCircle, LogOut, Upload } from "lucide-react"
import { signOut } from "next-auth/react"
import { ChatWidget } from "@/components/chat/ChatWidget"
import { useRouter } from "next/navigation"

type Activity = {
    query: string
    response: string
    created_at: string
    intent: string
    is_escalated: number
}

import { useLanguage } from "@/components/LanguageContext"

export default function DashboardPage() {
    const router = useRouter()
    const { data: session } = useSession()
    const { t } = useLanguage()
    const [activities, setActivities] = useState<Activity[]>([])
    const [loading, setLoading] = useState(true)

    // ... useEffect ...

    const handleChatbotClick = () => {
        const chatButton = document.querySelector('[data-chat-trigger]') as HTMLElement
        if (chatButton) chatButton.click()
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        {t("welcome")}, {session?.user?.name || "Student"}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        {t("overview")}
                    </p>
                </div>
                <Button variant="outline" onClick={() => signOut()}>
                    <LogOut className="mr-2 h-4 w-4" /> {t("logout")}
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Quick Access */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>{t("quick_access")}</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <Button
                            variant="secondary"
                            className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
                            onClick={handleChatbotClick}
                        >
                            <MessageSquare className="h-8 w-8 text-blue-500" />
                            <span>{t("chatbot")}</span>
                        </Button>
                        <Button
                            variant="secondary"
                            className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-green-100 dark:hover:bg-green-900 transition-colors"
                            onClick={() => router.push('/documents')}
                        >
                            <FileText className="h-8 w-8 text-green-500" />
                            <span>{t("documents")}</span>
                        </Button>
                        <Button
                            variant="secondary"
                            className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-orange-100 dark:hover:bg-orange-900 transition-colors"
                            onClick={() => router.push('/faqs')}
                        >
                            <HelpCircle className="h-8 w-8 text-orange-500" />
                            <span>{t("faqs")}</span>
                        </Button>
                        <Button
                            variant="secondary"
                            className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-purple-100 dark:hover:bg-purple-900 transition-colors"
                            onClick={() => router.push('/upload-document')}
                        >
                            <Upload className="h-8 w-8 text-purple-500" />
                            <span>{t("upload_doc")}</span>
                        </Button>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle>{t("recent_activity")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {!session ? (
                            <p className="text-sm text-gray-500">Please log in to view recent activity.</p>
                        ) : loading ? (
                            <p className="text-sm text-gray-500">Loading...</p>
                        ) : activities.length > 0 ? (
                            <ul className="space-y-4">
                                {activities.map((activity, idx) => (
                                    <li key={idx} className="flex items-start space-x-3 text-sm">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <p className="font-medium truncate max-w-[200px]">{activity.query}</p>
                                                {activity.is_escalated === 1 && (
                                                    <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">Escalated</span>
                                                )}
                                            </div>
                                            <div className="flex justify-between items-center mt-1">
                                                <p className="text-xs text-gray-400">
                                                    {new Date(activity.created_at).toLocaleString()}
                                                </p>
                                                {activity.intent && (
                                                    <span className="text-xs text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full">
                                                        {JSON.parse(activity.intent).type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-500">No recent activity</p>
                        )}
                    </CardContent>
                </Card>
            </div>
            <ChatWidget />
        </div>
    )
}
