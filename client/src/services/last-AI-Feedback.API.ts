import { useQuery } from "@tanstack/react-query";

export interface LastAiFeedback {
    transcript: string;
    pronunciation: {
        score: number;
        summary: string;
        issues: Array<{
            word: string;
            issue: string;
            feedback: string;
            confidence: number;
        }>;
    };
    grammar: {
        score: number;
        corrected_text: string;
        issues: Array<{
            original: string;
            corrected: string;
            explanation: string;
        }>;
    };
    emotion: {
        primary: string;
        confidence: number;
        explanation: string;
    };
}

async function fetchLastAiFeedback(): Promise<LastAiFeedback> {
    const res = await fetch('/api/last-ai-feedback');
    if (!res.ok) 
        throw new Error('Failed to fetch last AI feedback');
    return res.json();
}

export function useLastAiFeedback() {
    return useQuery({
        queryKey: ['lastAiFeedback'],
        queryFn: () => fetchLastAiFeedback(),
        staleTime: 1000 * 60 * 5,
    });
}