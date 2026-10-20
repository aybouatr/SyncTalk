import { useQuery } from '@tanstack/react-query';
import type { userDTO } from '../types/userDTO'

const fetchUser = async (): Promise<userDTO> => {
  const res = await fetch('/api/user/profile');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
};

export function getUserData() {
  return useQuery<userDTO>({
    queryKey: ['userProfile'],
    queryFn: fetchUser,
    staleTime: 1000 * 60 * 5,
  });
}