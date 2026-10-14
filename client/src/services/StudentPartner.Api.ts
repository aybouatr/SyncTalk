import { useQuery } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { StudentPartnerDTO } from "../types/StudentPartnerDTO";

const fetchRecentPartner = async (count: number = 1): Promise<StudentPartnerDTO[]> => {
  const res = await fetch(`/api/recent-partners/partners?count=${count}`);
  if (!res.ok) throw new Error('Failed to fetch recent partner');
  return res.json();
};

export function getRecentPartner(count: number = 1) {
  return useQuery({
    queryKey: ['recentPartners', count],
    queryFn: () => fetchRecentPartner(count),
    staleTime: 1000 * 60 * 5,
  });
}

const fetchPartnerPage = async ({ pageParam = 1 }): Promise<StudentPartnerDTO[]> => {
    const res = await fetch(`/api/recent-partners/partners?page=${pageParam}&limit=5`);
    if (!res.ok) throw new Error('Failed to fetch partners');
    return res.json();
}

export function useInfinitePartners() {
    return useInfiniteQuery({
        queryKey: ['infinitePartners'],
        queryFn: fetchPartnerPage,
        initialPageParam: 1,
        // Tells React Query how to get the next page number
        getNextPageParam: (lastPage, allPages) => {
            // If the last page returned items, assume there's a next page
            return lastPage.length > 0 ? allPages.length + 1 : undefined;
        },
        staleTime: 1000 * 60 * 5,
    });
}