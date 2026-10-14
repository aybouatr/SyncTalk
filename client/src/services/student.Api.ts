import { useQuery } from '@tanstack/react-query';
import type { StudentResponseDTO } from '../types/StudentResponseDTO'

const fetchUser = async (): Promise<StudentResponseDTO> => {
  const res = await fetch('/api/user/profile');
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
};

export function getUserData() {
  return useQuery<StudentResponseDTO>({
    queryKey: ['userProfile'],
    queryFn: fetchUser,
    staleTime: 1000 * 60 * 5,
  });
}