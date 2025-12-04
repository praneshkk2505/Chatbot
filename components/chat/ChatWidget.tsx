"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, X, Send, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

type Message = {
    id: string
    role: "user" | "bot"
    content: string
    timestamp: Date
    intent?: {
        type: string
        confidence: number
        language: string
    }
}

import { useLanguage } from "@/components/LanguageContext"

export function ChatWidget() {
    const { language, t } = useLanguage()
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Update welcome message when language changes
    useEffect(() => {
        setMessages(prev => {
            // If the first message is the bot's welcome message, update it
            if (prev.length > 0 && prev[0].id === "1" && prev[0].role === "bot") {
                const newWelcome = { ...prev[0], content: t("bot_welcome") }
                return [newWelcome, ...prev.slice(1)]
            }
            return prev
        })
    }, [language, t])

    useEffect(() => {
        if (messages.length === 0) {
            setMessages([{
                id: "1",
                role: "bot",
                content: t("bot_welcome"),
                timestamp: new Date(),
            }])
        }
    }, [])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages, isOpen])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
            timestamp: new Date(),
        }

        setMessages((prev) => [...prev, userMessage])
        setInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: input, language }),
            })

            if (!response.ok) throw new Error("Failed to fetch response")

            const data = await response.json()
            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "bot",
                content: data.response,
                timestamp: new Date(),
                intent: data.intent
            }

            setMessages((prev) => [...prev, botMessage])
        } catch (error) {
            console.error("Chat error:", error)
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "bot",
                content: t("connection_error"),
                timestamp: new Date(),
            }
            setMessages((prev) => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="fixed bottom-4 right-4 z-50">
            {!isOpen && (
                <Button
                    onClick={() => setIsOpen(true)}
                    className="h-14 w-14 rounded-full shadow-lg"
                    data-chat-trigger
                >
                    <MessageCircle className="h-8 w-8" />
                </Button>
            )}

            {isOpen && (
                <Card className="w-80 sm:w-96 h-[500px] flex flex-col shadow-xl">
                    <CardHeader className="flex flex-row items-center justify-between p-4 border-b">
                        <CardTitle className="text-lg">{t("campus_assistant")}</CardTitle>
                        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                            <X className="h-5 w-5" />
                        </Button>
                    </CardHeader>
                    <CardContent className="flex-1 p-0 overflow-hidden">
                        <ScrollArea className="h-full p-4">
                            <div className="space-y-4">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={cn(
                                            "flex w-full flex-col",
                                            msg.role === "user" ? "items-end" : "items-start"
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "max-w-[80%] rounded-lg px-4 py-2 text-sm",
                                                msg.role === "user"
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted"
                                            )}
                                        >
                                            {msg.content}
                                        </div>
                                        {msg.intent?.type === 'ESCALATION' && (
                                            <div className="mt-1 text-xs text-red-500 font-semibold flex items-center">
                                                {t("human_agent_requested")}
                                            </div>
                                        )}
                                        {msg.role === 'bot' && msg.intent && (
                                            <div className="mt-1 text-[10px] text-gray-400">
                                                {msg.intent.language.toUpperCase()} | {msg.intent.type}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex justify-start">
                                        <div className="bg-muted rounded-lg px-4 py-2">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        </div>
                                    </div>
                                )}
                                <div ref={scrollRef} />
                            </div>
                        </ScrollArea>
                    </CardContent>
                    <CardFooter className="p-4 border-t">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                handleSend()
                            }}
                            className="flex w-full space-x-2"
                        >
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t("type_message")}
                                disabled={isLoading}
                            />
                            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </CardFooter>
                </Card>
            )}
        </div>
    )
}
