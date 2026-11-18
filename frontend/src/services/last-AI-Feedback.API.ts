import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import {fetchUser} from "./student.Api";
import type {userDTO} from "../types/userDTO";
import { fetchWithRefresh } from "./fetchWithRefresh";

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

const fetchLastAiFeedback = async (): Promise<LastAiFeedback | null> => {
    const user: userDTO = await fetchUser();
    const studentId = user.id;
    const res = await fetchWithRefresh(`/api/Feedback/${studentId}`, {
        method: 'GET',
    });

    if (!res.ok) 
        throw new Error('Failed to fetch last AI feedback');

    if (res.status === 204) {
        console.log('No last AI feedback found for studentId:', studentId);
        return null;
    }

    const raw: { content: string } =  await res.json();

    const feedback: LastAiFeedback =  JSON.parse(raw.content);
    return feedback;
}

export function useLastAiFeedback() {
    return useQuery<LastAiFeedback | null>({
        queryKey: ['lastAiFeedback'],
        queryFn: fetchLastAiFeedback,
        staleTime: STALE_TIME,
    });
}

export async function updateLastAiFeedback(feedback: LastAiFeedback): Promise<void> {
    const user: userDTO = await fetchUser();
    const studentId = user.id;

    const res = await fetchWithRefresh(`/api/Feedback/${studentId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: JSON.stringify(feedback) }),
    });

    if (!res.ok) {
        throw new Error('Failed to update last AI feedback');
    }
}