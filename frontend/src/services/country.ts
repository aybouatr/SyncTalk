import { useQuery } from "@tanstack/react-query";
import { STALE_TIME } from "../utils/Stale-Time";

export type NationalityOption = { value: string; label: string };

type NationalityDTO = {
  id: number;
  name: string;
};

async function fetchNationalities(): Promise<NationalityOption[]> {
  const response = await fetch("/api/Nationality/GetAllNationalities");

  if (!response.ok) {
    throw new Error("Could not load nationalities.");
  }

  const data: NationalityDTO[] = await response.json();

  return data.map((country) => ({
    value: String(country.id),
    label: country.name,
  }));
}

export default function useNationalities() {
  return useQuery<NationalityOption[]>({
    queryKey: ["nationalities"],
    queryFn: fetchNationalities,
    staleTime: STALE_TIME,
  });
}