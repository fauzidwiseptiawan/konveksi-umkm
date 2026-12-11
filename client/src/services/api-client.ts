import { useAuthStore } from "@/stores/auth.store";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Flags untuk mencegah race condition refresh token bersamaan
let isStaffRefreshing = false;
let staffRefreshPromise: Promise<string | null> | null = null;

let isCustomerRefreshing = false;
let customerRefreshPromise: Promise<string | null> | null = null;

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

async function refreshStaffAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      useAuthStore.getState().logout();
      return null;
    }

    const result = await response.json();
    const newAccessToken = result.data?.accessToken || result.accessToken;
    if (newAccessToken) {
      useAuthStore.getState().setAccessToken(newAccessToken);
      return newAccessToken;
    }
    useAuthStore.getState().logout();
    return null;
  } catch {
    useAuthStore.getState().logout();
    return null;
  }
}

async function handleStaffRefresh(): Promise<string | null> {
  if (isStaffRefreshing && staffRefreshPromise !== null) {
    return staffRefreshPromise;
  }

  isStaffRefreshing = true;
  staffRefreshPromise = refreshStaffAccessToken().finally(() => {
    isStaffRefreshing = false;
    staffRefreshPromise = null;
  });

  return staffRefreshPromise;
}

async function refreshCustomerAccessToken(): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/customer/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      useCustomerAuthStore.getState().logout();
      return null;
    }

    const result = await response.json();
    const newAccessToken = result.data?.accessToken || result.accessToken;
    if (newAccessToken) {
      useCustomerAuthStore.getState().setAccessToken(newAccessToken);
      return newAccessToken;
    }
    useCustomerAuthStore.getState().logout();
    return null;
  } catch {
    useCustomerAuthStore.getState().logout();
    return null;
  }
}

async function handleCustomerRefresh(): Promise<string | null> {
  if (isCustomerRefreshing && customerRefreshPromise !== null) {
    return customerRefreshPromise;
  }

  isCustomerRefreshing = true;
  customerRefreshPromise = refreshCustomerAccessToken().finally(() => {
    isCustomerRefreshing = false;
    customerRefreshPromise = null;
  });

  return customerRefreshPromise;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { skipAuth = false, headers: customHeaders, ...restOptions } = options;

  const headers: Record<string, string> = {
    ...(customHeaders as Record<string, string>),
  };

  if (!(restOptions.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Cek apakah endpoint untuk Portal Pelanggan (/me atau /auth/customer)
  const isCustomerRoute = endpoint.startsWith("/me") || endpoint.startsWith("/auth/customer");

  // Inject access token secara STRICT (Customer Route vs Staff Route)
  if (!skipAuth) {
    const customerToken = useCustomerAuthStore.getState().accessToken;
    const staffToken = useAuthStore.getState().accessToken;

    const tokenToUse = isCustomerRoute ? customerToken : staffToken;

    if (tokenToUse) {
      headers.Authorization = `Bearer ${tokenToUse}`;
    }
  }

  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers,
    credentials: "include",
  });

  // Auto-refresh jika 401 (token expired)
  if (response.status === 401 && !skipAuth) {
    if (isCustomerRoute) {
      // Coba refresh token pelanggan dari cookie customer_refreshToken
      const newCustomerToken = await handleCustomerRefresh();
      if (newCustomerToken) {
        headers.Authorization = `Bearer ${newCustomerToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...restOptions,
          headers,
          credentials: "include",
        });
      } else {
        useCustomerAuthStore.getState().logout();
        const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
        if (
          typeof window !== "undefined" &&
          !currentPath.includes("/customer/login") &&
          !currentPath.includes("/customer/register")
        ) {
          window.location.href = "/customer/login";
        }
        const errJson = await response.json().catch(() => ({}));
        throw new ApiClientError(
          401,
          "UNAUTHORIZED",
          errJson.message || errJson.error?.message || "Sesi login pelanggan telah berakhir",
        );
      }
    } else {
      // Refresh token staf
      const newStaffToken = await handleStaffRefresh();
      if (newStaffToken) {
        headers.Authorization = `Bearer ${newStaffToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...restOptions,
          headers,
          credentials: "include",
        });
      } else {
        if (typeof window !== "undefined" && !window.location.pathname.includes("/auth/login")) {
          window.location.href = "/auth/login";
        }
        throw new ApiClientError(401, "UNAUTHORIZED", "Sesi login staf telah berakhir");
      }
    }
  }

  const result = await response.json();

  if (!response.ok) {
    const errorBody = result as ApiErrorResponse;
    throw new ApiClientError(
      response.status,
      errorBody.error?.code || "UNKNOWN_ERROR",
      errorBody.error?.message || result.message || "Terjadi kesalahan",
      errorBody.error?.details,
    );
  }

  return result as ApiResponse<T>;
}
