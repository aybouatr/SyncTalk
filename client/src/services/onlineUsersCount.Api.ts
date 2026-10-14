import { useQuery } from "@tanstack/react-query"
import type { onlineUsersApi } from '../types/onlineUsers'

const fetchOnlineUsersCount = async (): Promise<onlineUsersApi> => {
    const res = await fetch('/api/notification/online-users');
    if (!res.ok) throw new Error('Network response was not ok');
    return res.json();
}

export function getOnlineUsersCount() {
    return useQuery<onlineUsersApi>({
        queryKey : ['onlineUsersCount'],
        queryFn : fetchOnlineUsersCount,
        staleTime: 1000 * 60 * 5,
    });
}