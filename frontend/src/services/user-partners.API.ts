import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import type { partnerDTO } from "../types/partnerDTO";
import { getAccessToken } from "./authStorage";

const fetchRecentPartner = async (count: number = 1): Promise<partnerDTO[]> => {
	const res = await fetch(`/api/GetRecentPartners?count=${count}`, {
    	method: 'GET',
    	headers: {
    	  'Content-Type': 'application/json',
    	  'Authorization': `Bearer ${getAccessToken()}`,
    	},
	});
	if (!res.ok) 
		throw new Error('Failed to fetch recent partner');
	const data = await res.json();
	// console.log('response is:', data);
	return data.allStudentMatched                   ;
};

export function useRecentPartner(count: number = 1) {
  return useQuery({
    queryKey: ['recentPartners', count],
    queryFn: () => fetchRecentPartner(count),
    staleTime: STALE_TIME,
  });
}

const fetchPartnerPage = async (page: number = 1, pageSize: number = 4): Promise<partnerDTO[]> => {
    const res = await fetch(`/api/GetRecentPartners?page=${page}&pageSize=${pageSize}`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': `Bearer ${getAccessToken()}`,
		},
	});

    if (!res.ok) { 
		throw new Error('Failed to fetch partners');
	}

    const data = await res.json();
	console.log('response is:', data);
	return data.allStudentMatched;
}

export function usePartnersByPages(page: number, pageSize: number = 4) {
	return useQuery<partnerDTO[]>({
		queryKey: ['partners', page],
		queryFn: () => fetchPartnerPage(page, pageSize),
		staleTime: STALE_TIME,
	});
}

const fetchPartnersCount = (): number => { // hardcoded for now, should be fetched from the backend
	return 1;
}

export function usePartnersCount() {
	return useQuery<number>({
		queryKey: ['partnersCount'],
		queryFn: fetchPartnersCount,
		staleTime: STALE_TIME,
	});
}