import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from '../utils/Stale-Time'
import type { partnerDTO } from "../types/partnerDTO";

const fetchRecentPartner = async (count: number = 1): Promise<partnerDTO[]> => {
  const res = await fetch(`/api/recent-partners/partners?count=${count}`);
  if (!res.ok) throw new Error('Failed to fetch recent partner');
  return res.json();
};

export function useRecentPartner(count: number = 1) {
  return useQuery({
    queryKey: ['recentPartners', count],
    queryFn: () => fetchRecentPartner(count),
    staleTime: STALE_TIME,
  });
}

const fetchPartnerPage = async (pageParam : number = 1 ): Promise<partnerDTO[]> => {
    const res = await fetch(`/api/recent-partners/partners?page=${pageParam}&limit=4`);

    if (!res.ok) { 
		throw new Error('Failed to fetch partners');
	}

    const data = await res.json();
	return data.partners;
}

export function usePartnersByPages(page: number) {
	return useQuery<partnerDTO[]>({
		queryKey: ['partners', page],
		queryFn: () => fetchPartnerPage(page),
		staleTime: STALE_TIME,
	});
}

const fetchPartnersCount = async (): Promise<number> => {
	const response = await fetch('/api/partners/count');

	if (!response.ok) {
		throw new Error('Failed to fetch partners count');
	}

	const data = await response.json();
	return data.count;
}

export function usePartnersCount() {
	return useQuery<number>({
		queryKey: ['partnersCount'],
		queryFn: fetchPartnersCount,
		staleTime: STALE_TIME,
	});
}