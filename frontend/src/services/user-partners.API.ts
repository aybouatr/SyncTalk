import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import type { partnerDTO } from "../types/partnerDTO";
import { fetchWithRefresh } from "./fetchWithRefresh";

const fetchRecentPartner = async (count: number = 1): Promise<partnerDTO[]> => {
	const res = await fetchWithRefresh(`/api/GetRecentPartners?count=${count}`, {
    	method: 'GET',
	});
	if (!res.ok) 
		throw new Error('Failed to fetch recent partner');

	
	if (res.status === 204) {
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

    const res = await fetchWithRefresh(`/api/GetRecentPartners?page=${page}&pageSize=${pageSize}`, {
		method: 'GET',
	});

    if (!res.ok) { 
		throw new Error('Failed to fetch partners');
	}

	if (res.status === 204) {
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

const fetchPartnerById = async (partnerId: number): Promise<partnerDTO> => {
	const res = await fetchWithRefresh(`/api/GetPartnerById?partnerId=${partnerId}`, {
		method: 'GET',
	});

	if (!res.ok) {
		throw new Error('Failed to fetch partner by ID');
	}

	if (res.status === 204) {
		throw new Error('Partner not found');
	}

	const data = await res.json();

	return (data);
};

export function usePartnerById(partnerId: number) {
	return useQuery<partnerDTO>({
		queryKey: ['partner', partnerId],
		queryFn: () => fetchPartnerById(partnerId),
		staleTime: STALE_TIME,
	});
}

const fetchPartnersCount = async (): Promise<number> => {
	const res = await fetchWithRefresh('/api/GetRecentPartnersCount', {
		method: 'GET',
	});

	if (!res.ok) {
		throw new Error('Failed to fetch partners count');
	}

	if (res.status === 204) {
		return 0;
	}

	const count = await res.json();
	return count;
}

export function usePartnersCount() {
	return useQuery<number>({
		queryKey: ['partnersCount'],
		queryFn: fetchPartnersCount,
		staleTime: STALE_TIME,
	});
}

export async function addNewPartner(partnerId: number): Promise<string> {
    const params = new URLSearchParams({
        PartnerStudentId: partnerId.toString(),
    })

    const response = await fetchWithRefresh(`/api/AddMatchInteraction?${params}`, {
        method: 'POST',
    })

    if (!response.ok) {
        throw new Error(`Add match interaction failed: ${response.status} ${await response.text()}`)
    }

    return response.text()
}
const fetchPartnersByName = async (name: string): Promise<partnerDTO[]> => {
	const res = await fetchWithRefresh(`/api/GetPartnerByName?name=${name}`, {
		method: 'GET',
	});

	if (res.status === 204) {
		return [];
	}

	if (!res.ok) {
		throw new Error('Failed to search partners by name');
	}

	return await res.json();
};

export function usePartnersByName(name: string) {
	return useQuery<partnerDTO[]>({
		queryKey: ['partnersByName', name],
		queryFn: () => fetchPartnersByName(name),
		enabled: name.length > 0,
		staleTime: STALE_TIME,
	});
}
