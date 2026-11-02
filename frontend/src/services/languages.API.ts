import { useQuery } from "@tanstack/react-query";
import type { LanguagesDTO } from "../types/languagesDTO";
import { STALE_TIME } from '../utils/Stale-Time'

const fetchLanguages = async (): Promise<LanguagesDTO[]> => {
    const response = await fetch('/api/Language/GetAllLanguages');
    if (!response.ok) {
        throw new Error('failed to fetch languages');
    }
    const raw: { id: number; name: string; flag: string }[] = await response.json();
    const data: LanguagesDTO[] = raw.map((item) => ({
        id: item.id,
        language: item.name,
        flag: item.flag,
    }));
    
    return data;
    // const data : LanguagesDTO[] = await response.json();
    // console.log("fetched languages data is:", data);
    // return data;
}

export default function useLanguages() {
    return useQuery<LanguagesDTO[]>({
        queryKey: ['Languages'],
        queryFn: fetchLanguages,
        staleTime: STALE_TIME,
    });
}