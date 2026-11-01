import { useQuery } from "@tanstack/react-query"
import type { onlineUsersApi } from '../types/onlineUsers'
import { STALE_TIME } from '../utils/Stale-Time'

const fetchOnlineUsersCount = async (): Promise<onlineUsersApi> => {
    const res = await fetch('/api/notification/online-users');
    if (!res.ok) throw new Error('Network response was not ok');
    return res.json();
}

export function useOnlineUsersCount() {
    return useQuery<onlineUsersApi>({
        queryKey : ['onlineUsersCount'],
        queryFn : fetchOnlineUsersCount,
        staleTime: STALE_TIME,
    });
}