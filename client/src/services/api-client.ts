import { useAuthStore } from "@/stores/auth.store";
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Flag untuk mencegah race condition saat multiple 401 bersamaan
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

export class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function refreshAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include", // WAJIB — kirim cookie refreshToken
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      // Refresh gagal — force logout
      useAuthStore.getState().logout();
      return null;
    }

    const result = await response.json();
    const newAccessToken = result.data?.accessToken || result.accessToken;
    useAuthStore.getState().setAccessToken(newAccessToken);
    return newAccessToken;
  } catch {
    useAuthStore.getState().logout();
    return null;
  }
}

async function handleTokenRefresh(): Promise<string | null> {
  // Jika sudah ada proses refresh berjalan, tunggu yang sama
  if (isRefreshing && refreshPromise !== null) {
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = refreshAccessToken().finally(() => {
    isRefreshing = false;
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { skipAuth = false, headers: customHeaders, ...restOptions } = options;

  const headers: Record<string, string> = {
    ...(customHeaders as Record<string, string>),
  };

  // Jangan set Content-Type untuk FormData (browser otomatis set boundary)
  if (!(restOptions.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Inject access token dari Zustand store
  if (!skipAuth) {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers,
    credentials: "include", // WAJIB — agar cookie refreshToken dikirim
  });

  // Auto-refresh jika 401 (token expired)
  if (response.status === 401 && !skipAuth) {
    const newToken = await handleTokenRefresh();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...restOptions,
        headers,
        credentials: "include",
      });
    } else {
      // Refresh gagal, redirect ke login
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
      throw new ApiClientError(401, "UNAUTHORIZED", "Session expired");
    }
  }

  const result = await response.json();

  if (!response.ok) {
    const errorBody = result as ApiErrorResponse;
    throw new ApiClientError(
      response.status,
      errorBody.error.code || "UNKNOWN_ERROR",
      errorBody.error.message || "Terjadi kesalahan",
      errorBody.error.details,
    );
  }

  return result as ApiResponse<T>;
}
