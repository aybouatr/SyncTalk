import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import type { partnerDTO } from "../types/partnerDTO";
import { getAccessToken } from "./authStorage";

const fetchRecentPartner = async (count: number = 1): Promise<partnerDTO[]> => {
	const res = await fetch(`/api/GetRecentPartners?count=${count}`, {
    	method: 'GET',
    	headers: {
    	  'Authorization': `Bearer ${getAccessToken()}`,
    	},
	});
	if (!res.ok) 
		throw new Error('Failed to fetch recent partner');

	
	if (res.status === 204) {
		console.log('No recent partners found bababababababababa');
		return [];
	}
	const data = await res.json();
	return data.allStudentMatched;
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
			'Authorization': `Bearer ${getAccessToken()}`,
		},
	});

    if (!res.ok) { 
		throw new Error('Failed to fetch partners');
	}

	if (res.status === 204) {
		console.log('No partners found for page: hahahahahahahahahahahahahahah');
		return [];
	}

    const data = await res.json();
	return data.allStudentMatched;
}

export function usePartnersByPages(partnersCount: number, page: number, pageSize: number = 4) {
	console.log('partnersCount is:', partnersCount);
	return useQuery<partnerDTO[]>({
		queryKey: ['partners', page],
		queryFn: () => fetchPartnerPage(page, pageSize),
		staleTime: STALE_TIME,
	});
}

const fetchPartnersCount = (): number => { // hardcoded for now, should be fetched from the backend
	return 2;
}

export function usePartnersCount() {
	return useQuery<number>({
		queryKey: ['partnersCount'],
		queryFn: fetchPartnersCount,
		staleTime: STALE_TIME,
	});
}