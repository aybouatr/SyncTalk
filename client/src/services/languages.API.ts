import { useQuery } from "@tanstack/react-query";
import type { LanguagesDTO } from "../types/languagesDTO";
import { STALE_TIME } from '../utils/Stale-Time'

const fetchLanguages = async (): Promise<LanguagesDTO[]> => {
    const response = await fetch('/api/languages');
    if (!response.ok) {
        throw new Error('failed to fetch languages');
    }
    const data : LanguagesDTO[] = await response.json();

    return data;
}

export default function useLanguages() {
    return useQuery<LanguagesDTO[]>({
        queryKey: ['Languages'],
        queryFn: fetchLanguages,
        staleTime: STALE_TIME,
    });
}