import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { LoginRequest, RegisterRequest } from "@/types/auth.types";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
};

// Hook: Ambil profil user
export function useProfile() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: async () => {
      const result = await authService.getProfile();
      return result.data;
    },
    enabled: isAuthenticated,
    staleTime: 60 * 1000, // 1 menit — data sensitif
    gcTime: 2 * 60 * 1000,
  });
}

// Hook: Login
export function useLogin() {
  const { setAuth } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const result = await authService.login(data);
      return result.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
      // Pre-populate profile cache
      queryClient.setQueryData(authKeys.profile(), data.user);
    },
  });
}

// Hook: Register
export function useRegister() {
  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const result = await authService.register(data);
      return result.data;
    },
  });
}

// Hook: Logout
export function useLogout() {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      logout();
      queryClient.clear(); // Hapus SEMUA cache saat logout
    },
  });
}

// Hook: Silent refresh (dipanggil saat aplikasi mount)
export function useSilentRefresh() {
  const { setAuth, setLoading, logout } = useAuthStore();

  return useQuery({
    queryKey: ["auth", "silent-refresh"],
    queryFn: async () => {
      try {
        // 1. Coba refresh token
        const refreshResult = await authService.refresh();
        const accessToken = refreshResult.data.accessToken;

        // 2. Set token dulu agar getProfile bisa pakai token
        useAuthStore.getState().setAccessToken(accessToken);

        // 3. Ambil profile dengan token baru
        const profileResult = await authService.getProfile();

        setAuth(profileResult.data, accessToken);
        return profileResult.data;
      } catch {
        logout();
        return null;
      } finally {
        setLoading(false);
      }
    },
    retry: false,
    staleTime: Infinity, // Hanya dijalankan 1x
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
}
