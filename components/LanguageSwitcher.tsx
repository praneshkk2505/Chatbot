"use client"

import { useLanguage, LANGUAGES } from "./LanguageContext"
import { Globe } from "lucide-react"

export function LanguageSwitcher() {
    const { language, setLanguage } = useLanguage()

    return (
        <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm p-1 rounded-md border shadow-sm">
            <Globe className="h-4 w-4 text-gray-500 ml-1" />
            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="h-8 text-xs bg-transparent border-none focus:ring-0 cursor-pointer outline-none"
            >
                {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.nativeName}
                    </option>
                ))}
            </select>
        </div>
    )
}
