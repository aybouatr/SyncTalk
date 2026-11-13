import { useQuery } from '@tanstack/react-query';
import type { userDTO } from '../types/userDTO'
import { STALE_TIME } from '../utils/Stale-Time'
import { fetchWithRefresh } from './fetchWithRefresh';

export const fetchUser = async (): Promise<userDTO> => {
  const res = await fetchWithRefresh('/api/Student/me', {
    method: 'GET',
  });

  if (!res.ok) {
    throw new Error('Network response was not ok');
  }

  return res.json();
};

export function useUserData() {
  return useQuery<userDTO>({
    queryKey: ['userProfile'],
    queryFn: fetchUser,
    staleTime: STALE_TIME,
  });
}