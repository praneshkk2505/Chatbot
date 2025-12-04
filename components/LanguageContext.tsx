"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

type Language = "en" | "hi" | "ta" | "te" | "kn" | "ml" | "mr" | "gu" | "bn" | "pa"

interface LanguageContextType {
    language: Language
    setLanguage: (lang: Language) => void
    t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export const LANGUAGES: { code: Language; name: string; nativeName: string }[] = [
    { code: "en", name: "English", nativeName: "English" },
    { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
    { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు" },
    { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ" },
    { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
    { code: "mr", name: "Marathi", nativeName: "मराठी" },
    { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা" },
    { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
]

// Placeholder translations - in a real app, this would be a large dictionary
const TRANSLATIONS: Record<Language, Record<string, string>> = {
    en: {
        "welcome": "Welcome",
        "quick_access": "Quick Access",
        "recent_activity": "Recent Activity",
        "chatbot": "Chatbot",
        "documents": "Documents",
        "faqs": "FAQs",
        "upload_doc": "Upload Doc",
        "logout": "Logout",
        "overview": "Here is your daily overview.",
        "campus_assistant": "Campus Assistant",
        "type_message": "Type your message...",
        "human_agent_requested": "Human Agent Requested",
        "connection_error": "Sorry, I'm having trouble connecting right now. Please try again later.",
        "bot_welcome": "Hello! I am your campus assistant. How can I help you today?"
    },
    hi: {
        "welcome": "स्वागत है",
        "quick_access": "त्वरित पहुँच",
        "recent_activity": "हाल की गतिविधि",
        "chatbot": "चैटबॉट",
        "documents": "दस्तावेज़",
        "faqs": "सामान्य प्रश्न",
        "upload_doc": "दस्तावेज़ अपलोड करें",
        "logout": "लॉग आउट",
        "overview": "यहाँ आपका दैनिक अवलोकन है।",
        "campus_assistant": "कैंपस सहायक",
        "type_message": "अपना संदेश टाइप करें...",
        "human_agent_requested": "मानव एजेंट का अनुरोध किया गया",
        "connection_error": "क्षमा करें, मुझे अभी कनेक्ट करने में समस्या हो रही है। कृपया बाद में पुनः प्रयास करें।",
        "bot_welcome": "नमस्ते! मैं आपका कैंपस सहायक हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?"
    },
    ta: {
        "welcome": "வரவேற்பு",
        "quick_access": "விரைவு அணுகல்",
        "recent_activity": "சமீபத்திய செயல்பாடு",
        "chatbot": "சாட்போட்",
        "documents": "ஆவணங்கள்",
        "faqs": "கேள்விகள்",
        "upload_doc": "பதிவேற்றம்",
        "logout": "வெளியேறு",
        "overview": "உங்கள் தினசரி கண்ணோட்டம் இங்கே.",
        "campus_assistant": "வளாக உதவியாளர்",
        "type_message": "உங்கள் செய்தியை தட்டச்சு செய்யவும்...",
        "human_agent_requested": "மனித முகவர் கோரப்பட்டுள்ளது",
        "connection_error": "மன்னிக்கவும், இப்போது இணைப்பதில் சிக்கல் உள்ளது. பின்னர் முயற்சிக்கவும்.",
        "bot_welcome": "வணக்கம்! நான் உங்கள் வளாக உதவியாளர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?"
    },
    te: {
        "welcome": "స్వాగతం",
        "quick_access": "త్వరిత ప్రాప్యత",
        "recent_activity": "ఇటీవలి కార్యాచరణ",
        "chatbot": "చాట్‌బాట్",
        "documents": "పత్రాలు",
        "faqs": "ప్రశ్నలు",
        "upload_doc": "అప్‌లోడ్",
        "logout": "లాగ్ అవుట్",
        "overview": "ఇక్కడ మీ రోజువారీ అవలోకనం ఉంది.",
        "campus_assistant": "క్యాంపస్ అసిస్టెంట్",
        "type_message": "మీ సందేశాన్ని టైప్ చేయండి...",
        "human_agent_requested": "హ్యూమన్ ఏజెంట్ అభ్యర్థించబడింది",
        "connection_error": "క్షమించండి, కనెక్ట్ చేయడంలో సమస్య ఉంది. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.",
        "bot_welcome": "హలో! నేను మీ క్యాంపస్ అసిస్టెంట్‌ని. ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను?"
    },
    kn: {
        "welcome": "ಸ್ವಾಗತ",
        "quick_access": "ತ್ವರಿತ ಪ್ರವೇಶ",
        "recent_activity": "ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ",
        "chatbot": "ಚಾಟ್‌ಬಾಟ್",
        "documents": "ದಾಖಲೆಗಳು",
        "faqs": "ಪ್ರಶ್ನೆಗಳು",
        "upload_doc": "ಅಪ್‌ಲೋಡ್",
        "logout": "ಲಾಗ್ ಔಟ್",
        "overview": "ಇಲ್ಲಿದೆ ನಿಮ್ಮ ದೈನಂದಿನ ಅವಲೋಕನ.",
        "campus_assistant": "ಕ್ಯಾಂಪಸ್ ಸಹಾಯಕ",
        "type_message": "ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ...",
        "human_agent_requested": "ಮಾನವ ಪ್ರತಿನಿಧಿಯನ್ನು ವಿನಂತಿಸಲಾಗಿದೆ",
        "connection_error": "ಕ್ಷಮಿಸಿ, ಸಂಪರ್ಕಿಸಲು ಸಮಸ್ಯೆಯಾಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
        "bot_welcome": "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಕ್ಯಾಂಪಸ್ ಸಹಾಯಕ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?"
    },
    ml: {
        "welcome": "സ്വാഗതം",
        "quick_access": "വേഗത്തിലുള്ള ആക്സസ്",
        "recent_activity": "സമീപകാല പ്രവർത്തനം",
        "chatbot": "ചാറ്റ്ബോട്ട്",
        "documents": "രേഖകൾ",
        "faqs": "ചോദ്യങ്ങൾ",
        "upload_doc": "അപ്‌ലോഡ്",
        "logout": "ലോഗ് ഔട്ട്",
        "overview": "നിങ്ങളുടെ പ്രതിദിന അവലോകനം ഇതാ.",
        "campus_assistant": "ക്യാമ്പസ് അസിസ്റ്റന്റ്",
        "type_message": "നിങ്ങളുടെ സന്ദേശം ടൈപ്പ് ചെയ്യുക...",
        "human_agent_requested": "ഹ്യൂമൻ ഏജന്റ് അഭ്യർത്ഥിച്ചു",
        "connection_error": "ക്ഷമിക്കണം, കണക്റ്റുചെയ്യുന്നതിൽ പ്രശ്‌നമുണ്ട്. ദയവായി പിന്നീട് വീണ്ടും ശ്രമിക്കുക.",
        "bot_welcome": "ഹലോ! ഞാൻ നിങ്ങളുടെ ക്യാമ്പസ് അസിസ്റ്റന്റാണ്. ഇന്ന് എനിക്ക് നിങ്ങളെ എങ്ങനെ സഹായിക്കാനാകും?"
    },
    mr: {
        "welcome": "स्वागत आहे",
        "quick_access": "त्वरित प्रवेश",
        "recent_activity": "अलीकडील क्रियाकलाप",
        "chatbot": "चॅटबॉट",
        "documents": "कागदपत्रे",
        "faqs": "प्रश्न",
        "upload_doc": "अपलोड",
        "logout": "लॉग आउट",
        "overview": "येथे तुमचा दैनंदिन आढावा आहे.",
        "campus_assistant": "कॅम्पस सहाय्यक",
        "type_message": "तुमचा संदेश टाइप करा...",
        "human_agent_requested": "मानवी एजंट विनंती केली",
        "connection_error": "क्षमस्व, मला कनेक्ट करण्यात समस्या येत आहे. कृपया नंतर पुन्हा प्रयत्न करा.",
        "bot_welcome": "नमस्कार! मी तुमचा कॅम्पस सहाय्यक आहे. आज मी तुम्हाला कशी मदत करू शकतो?"
    },
    gu: {
        "welcome": "સ્વાગત છે",
        "quick_access": "ઝડપી પ્રવેશ",
        "recent_activity": "તાજેતરની પ્રવૃત્તિ",
        "chatbot": "ચેટબોટ",
        "documents": "દસ્તાવેજો",
        "faqs": "પ્રશ્નો",
        "upload_doc": "અપલોડ",
        "logout": "લોગ આઉટ",
        "overview": "અહીં તમારું દૈનિક વિહંગાવલોકન છે.",
        "campus_assistant": "કેમ્પસ સહાયક",
        "type_message": "તમારો સંદેશ લખો...",
        "human_agent_requested": "માનવ એજન્ટની વિનંતી કરી",
        "connection_error": "માફ કરશો, મને કનેક્ટ કરવામાં સમસ્યા આવી રહી છે. કૃપા કરીને પછીથી ફરી પ્રયાસ કરો.",
        "bot_welcome": "નમસ્તે! હું તમારો કેમ્પસ સહાયક છું. આજે હું તમને કેવી રીતે મદદ કરી શકું?"
    },
    bn: {
        "welcome": "স্বাগতম",
        "quick_access": "দ্রুত অ্যাক্সেস",
        "recent_activity": "সাম্প্রতিক কার্যকলাপ",
        "chatbot": "চ্যাটবট",
        "documents": "নথিপত্র",
        "faqs": "প্রশ্নাবলী",
        "upload_doc": "আপলোড",
        "logout": "লগ আউট",
        "overview": "এখানে আপনার দৈনিক ওভারভিউ।",
        "campus_assistant": "ক্যাম্পাস সহকারী",
        "type_message": "আপনার বার্তা টাইপ করুন...",
        "human_agent_requested": "মানব এজেন্ট অনুরোধ করা হয়েছে",
        "connection_error": "দুঃখিত, সংযোগ করতে সমস্যা হচ্ছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
        "bot_welcome": "হ্যালো! আমি আপনার ক্যাম্পাস সহকারী। আজ আমি আপনাকে কিভাবে সাহায্য করতে পারি?"
    },
    pa: {
        "welcome": "ਜੀ ਆਇਆਂ ਨੂੰ",
        "quick_access": "ਤੁਰੰਤ ਪਹੁੰਚ",
        "recent_activity": "ਹਾਲੀਆ ਗਤੀਵਿਧੀ",
        "chatbot": "ਚੈਟਬੋਟ",
        "documents": "ਦਸਤਾਵੇਜ਼",
        "faqs": "ਸਵਾਲ",
        "upload_doc": "ਅੱਪਲੋਡ",
        "logout": "ਲੌਗ ਆਉਟ",
        "overview": "ਇੱਥੇ ਤੁਹਾਡਾ ਰੋਜ਼ਾਨਾ ਸੰਖੇਪ ਜਾਣਕਾਰੀ ਹੈ।",
        "campus_assistant": "ਕੈਂਪਸ ਸਹਾਇਕ",
        "type_message": "ਆਪਣਾ ਸੁਨੇਹਾ ਟਾਈਪ ਕਰੋ...",
        "human_agent_requested": "ਮਨੁੱਖੀ ਏਜੰਟ ਦੀ ਬੇਨਤੀ ਕੀਤੀ ਗਈ",
        "connection_error": "ਮਾਫ ਕਰਨਾ, ਮੈਨੂੰ ਕਨੈਕਟ ਕਰਨ ਵਿੱਚ ਸਮੱਸਿਆ ਆ ਰਹੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
        "bot_welcome": "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਕੈਂਪਸ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?"
    },
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguage] = useState<Language>("en")

    useEffect(() => {
        const savedLang = localStorage.getItem("app_language") as Language
        if (savedLang && LANGUAGES.some(l => l.code === savedLang)) {
            setLanguage(savedLang)
        }
    }, [])

    const handleSetLanguage = (lang: Language) => {
        setLanguage(lang)
        localStorage.setItem("app_language", lang)
    }

    const t = (key: string) => {
        return TRANSLATIONS[language]?.[key] || key
    }

    return (
        <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    )
}

export function useLanguage() {
    const context = useContext(LanguageContext)
    if (context === undefined) {
        throw new Error("useLanguage must be used within a LanguageProvider")
    }
    return context
}
