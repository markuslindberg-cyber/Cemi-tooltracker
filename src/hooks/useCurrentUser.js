import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export const CURRENT_USER_KEY = ['user'];

/**
 * Inloggad användare, hämtad en gång och delad av hela appen.
 * Efter base44.auth.updateMe(): invalidera CURRENT_USER_KEY så uppdateras alla vyer.
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_KEY,
    queryFn: () => base44.auth.me(),
    staleTime: 5 * 60 * 1000,
  });
}
