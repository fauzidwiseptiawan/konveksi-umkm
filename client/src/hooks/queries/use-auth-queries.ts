import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { ChangePasswordRequest, LoginRequest, RegisterRequest, UpdateProfileRequest } from "@/types/auth.types";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
};

// Hook: Ambil profil user & sinkronkan ke Auth Store
export function useProfile() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: async () => {
      const result = await authService.getProfile();
      if (result.data) {
        useAuthStore.getState().setUser(result.data);
      }
      return result.data;
    },
    enabled: isAuthenticated,
    staleTime: 60 * 1000, // 1 menit — data sensitif
    gcTime: 2 * 60 * 1000,
  });
}

// Hook: Update Profile
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ data, avatar }: { data: UpdateProfileRequest; avatar?: File }) => {
      const result = await authService.updateProfile(data, avatar);
      return result.data;
    },
    onSuccess: (updatedUser) => {
      useAuthStore.getState().setUser(updatedUser);
      queryClient.setQueryData(authKeys.profile(), updatedUser);
    },
  });
}

// Hook: Change Password
export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: ChangePasswordRequest) => {
      const result = await authService.changePassword(data);
      return result.data;
    },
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
  const { isAuthenticated, accessToken, setAuth, setLoading, logout } = useAuthStore();

  return useQuery({
    queryKey: ["auth", "silent-refresh"],
    queryFn: async () => {
      const currentState = useAuthStore.getState();

      // Jika user sudah terautentikasi dan punya access token di memory, gunakan state yang ada
      if (currentState.isAuthenticated && currentState.accessToken && currentState.user) {
        currentState.setLoading(false);
        return currentState.user;
      }

      try {
        // 1. Coba refresh token
        const refreshResult = await authService.refresh();
        const newAccessToken = refreshResult.data.accessToken;

        // 2. Set token dulu agar getProfile bisa pakai token
        useAuthStore.getState().setAccessToken(newAccessToken);

        // 3. Ambil profile dengan token baru
        const profileResult = await authService.getProfile();

        setAuth(profileResult.data, newAccessToken);
        return profileResult.data;
      } catch {
        logout();
        return null;
      } finally {
        setLoading(false);
      }
    },
    enabled: !isAuthenticated || !accessToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
}

