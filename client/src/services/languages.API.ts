import { useQuery } from "@tanstack/react-query";
import type { Languages } from "../types/languagesDTO";
import { STALE_TIME } from '../utils/Stale-Time'

const fetchLanguages = async (): Promise<string[]> => {
    const response = await fetch('/api/languages');
    if (!response.ok) {
        throw new Error('failed to fetch languages');
    }
    const data : Languages[] = await response.json();

    const languages : string[] = data.map((item) => item.language);

    return languages
}

export default function useLanguages() {
    return useQuery<string[]>({
        queryKey: ['Languages'],
        queryFn: fetchLanguages,
        staleTime: STALE_TIME,
    });
}