"use client"

import { useState } from "react"
import { signIn, getSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()
    const [admissionNo, setAdmissionNo] = useState("")
    const [dob, setDob] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            const result = await signIn("credentials", {
                admissionNo,
                dob,
                redirect: false,
            })

            if (result?.error) {
                setError("Invalid admission number or date of birth")
            } else {
                const session = await getSession()
                if (session?.user?.role === "ADMIN") {
                    router.push("/admin")
                } else {
                    router.push("/dashboard")
                }
            }
        } catch (err) {
            setError("Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-center">Student Login</CardTitle>
                    <CardDescription className="text-center">
                        Enter your Admission Number and Date of Birth to access the portal.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="admissionNo">Admission Number</Label>
                            <Input
                                id="admissionNo"
                                type="text"
                                placeholder="e.g., 12345"
                                value={admissionNo}
                                onChange={(e) => setAdmissionNo(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dob">Date of Birth</Label>
                            <Input
                                id="dob"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                required
                            />
                        </div>
                        {error && (
                            <div className="flex items-center space-x-2 text-red-500 text-sm">
                                <AlertCircle size={16} />
                                <span>{error}</span>
                            </div>
                        )}
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Logging in..." : "Login"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="text-center text-sm text-gray-500">
                    <p>For demo, use Admission No: 12345 and DOB: 01/01/2000</p>
                </CardFooter>
            </Card>
        </div>
    )
}
