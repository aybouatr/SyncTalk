import { useQuery } from "@tanstack/react-query";
import { fetchInterests } from "./Interesting";
import { STALE_TIME } from "../utils/Stale-Time";

export type ApiInterest = {
  id: number;
  name: string;
  valueToExtractInterests: number;
  description: string;
  icon: string;
};

export default function useInterests() {
  return useQuery<ApiInterest[]>({
    queryKey: ["interests"],
    queryFn: fetchInterests,
    staleTime: STALE_TIME,
  });
}