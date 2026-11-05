import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { STALE_TIME } from '../utils/Stale-Time';
// import { getAccessToken } from '../services/authStorage';

type InterestDTO = {
    id: number;
    name: string;
    valueToExtractInterests: number;
};

const fetchInterests = async (): Promise<InterestDTO[]> => {
    const res = await fetch('/api/Interest/GetAllInterests');
    if (!res.ok)
        throw new Error('Network response was not ok');
    return res.json();
};

export function useInterests() {
    return useQuery<InterestDTO[]>({
        queryKey: ['interests'],
        queryFn: fetchInterests,
        staleTime: STALE_TIME,
    });
}

export function extractInterestNames(interests: InterestDTO[], interestsSum: number): string[] {
    const mask = BigInt(interestsSum);
    return interests
        .filter(i => {
            const value = BigInt(i.valueToExtractInterests);
            return value !== 0n && (mask & value) === value;
        })
        .map(i => i.name);
}

export function useInterestNames(interestsSum: number) {
    const { data, isLoading, error } = useInterests();

    const interests = useMemo(
        () => (data ? extractInterestNames(data, interestsSum) : []),
        [data, interestsSum]
    );

    return { interests, isLoading, error };
}



