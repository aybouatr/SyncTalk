import { useQuery } from '@tanstack/react-query';
import type { userDTO } from '../types/userDTO'
import { STALE_TIME } from '../utils/Stale-Time'

const fetchUser = async (): Promise<userDTO> => {
  const res = await fetch('/api/user/profile');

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