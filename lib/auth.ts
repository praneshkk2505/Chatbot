import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import db from "@/lib/db"

export const authOptions: NextAuthOptions = {
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                admissionNo: { label: "Admission Number", type: "text" },
                dob: { label: "Date of Birth", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.admissionNo || !credentials?.dob) {
                    return null
                }

                try {
                    const user = db.prepare('SELECT * FROM users WHERE admission_no = ?').get(credentials.admissionNo) as any

                    if (!user) {
                        return null
                    }

                    // Compare DOB
                    const inputDob = new Date(credentials.dob)
                    const userDob = new Date(user.dob)

                    if (
                        inputDob.getFullYear() !== userDob.getFullYear() ||
                        inputDob.getMonth() !== userDob.getMonth() ||
                        inputDob.getDate() !== userDob.getDate()
                    ) {
                        return null
                    }

                    return {
                        id: user.id,
                        name: user.admission_no,
                        role: user.role,
                    }
                } catch (error) {
                    console.error("Auth error:", error)
                    return null
                }
            },
        }),
    ],
    callbacks: {
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string
                session.user.role = token.role as string
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.role = (user as any).role
            }
            return token
        },
    },
}
