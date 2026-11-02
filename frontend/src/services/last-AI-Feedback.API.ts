import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import { getAccessToken } from "./authStorage";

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
    const res = await fetch('/api/Feedback/4', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken()}`,
        },
    });

    if (!res.ok) 
        throw new Error('Failed to fetch last AI feedback');

    const raw: { content: string } = await res.json();
    const feedback: LastAiFeedback = JSON.parse(raw.content);
    return feedback;
}

export function useLastAiFeedback() {
    return useQuery<LastAiFeedback>({
        queryKey: ['lastAiFeedback'],
        queryFn: () => fetchLastAiFeedback(),
        staleTime: STALE_TIME,
    });
}