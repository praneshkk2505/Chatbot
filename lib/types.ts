export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export interface Intent {
    type:
    | 'ADMISSIONS'
    | 'TUITION'
    | 'COURSE_CATALOG'
    | 'ACADEMIC_CALENDAR'
    | 'STUDENT_SERVICES'
    | 'CAMPUS_FACILITIES'
    | 'SCHOLARSHIP'
    | 'CONTACT'
    | 'ENROLLMENT'
    | 'GRADES'
    | 'GRADUATION'
    | 'EVENTS'
    | 'GREETING'
    | 'ESCALATION'
    | 'UNKNOWN';
    confidence: number;
    language: string; // ISO code e.g., 'en', 'es', 'fr'
    entities?: Record<string, string>;
}

export interface RAGContext {
    question: string;
    relevantDocs: string[];
    history: ChatMessage[];
}
