
import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from "../utils/Stale-Time";
import {type sessionsDTO, type sessionsStatsDTO } from "../types/sessionsDTO";
import { fetchWithRefresh } from "./fetchWithRefresh";


const fetchSession = async (): Promise<sessionsDTO[]> => {
    const response = await fetchWithRefresh("/api/appointments", {
        method: "GET",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch session");
    }
    
    const data = await response.json();

    return data.data;
};

export function useSession() {
    return useQuery<sessionsDTO[]>({
        queryKey: ["session"],
        queryFn: fetchSession,
        staleTime: STALE_TIME,
    });
}

const fetchSessionStats = async (): Promise<sessionsStatsDTO> => {
    const response = await fetchWithRefresh("/api/appointments/stats", {
        method: "GET",
    });

    if (!response.ok) {
        throw new Error("Failed to fetch session stats");
    }

    const data = await response.json();

    return data.data;
};

export function useSessionStats() {
    return useQuery<sessionsStatsDTO>({
        queryKey: ["sessionStats"],
        queryFn: fetchSessionStats,
        staleTime: STALE_TIME,
    });
}