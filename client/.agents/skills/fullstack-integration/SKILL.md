---
name: fullstack-integration-frontend
description: |
  Panduan lengkap integrasi frontend Next.js dengan backend NestJS.
  Mencakup: (1) API Client layer dengan fetch wrapper, auto-refresh token, error handling,
  (2) Integrasi autentikasi dengan standar keamanan tinggi (Zustand + httpOnly cookie + memory token),
  (3) TanStack Query untuk data fetching optimal (caching, retry, refetch, optimistic update),
  (4) Pattern CRUD generik untuk master data dengan pagination/sort/filter,
  (5) Type contracts yang mirror backend, (6) Route protection & middleware.
  Gunakan skill ini setiap kali membuat fitur baru yang terhubung ke API backend
  atau memodifikasi alur autentikasi dan data fetching.
---

# Integrasi Full-Stack — Sisi Frontend (Client)

Skill ini adalah panduan utama untuk menghubungkan frontend Next.js dengan backend NestJS. Seluruh instruksi dirancang untuk keamanan tinggi, performa optimal, dan konsistensi kode.

> **Prinsip Utama:**
> 1. **Access token TIDAK BOLEH** disimpan di localStorage/sessionStorage — hanya di memory (Zustand).
> 2. **Refresh token** dikelola sepenuhnya oleh httpOnly cookie — frontend tidak pernah menyentuhnya langsung.
> 3. **TanStack Query** adalah satu-satunya cara untuk data fetching — JANGAN gunakan `useEffect` + `useState` untuk fetch data.
> 4. **Zod** digunakan untuk validasi form — schema di-mirror dari backend.

---

## 1. Arsitektur & Struktur Folder

### 1.1 Struktur Integrasi

```
src/
├── services/                    # Layer komunikasi ke API
│   ├── api-client.ts            # Fetch wrapper utama (singleton)
│   ├── auth.service.ts          # Fungsi call endpoint auth
│   └── crud.service.ts          # Factory service CRUD generik
│
├── hooks/                       # Custom hooks
│   ├── use-auth.ts              # Hook autentikasi (login, logout, dll.)
│   └── queries/                 # TanStack Query hooks per modul
│       ├── use-auth-queries.ts  # Query hooks untuk auth (profile, dll.)
│       └── use-crud-queries.ts  # Factory query hooks CRUD generik
│
├── stores/                      # Zustand stores
│   └── auth.store.ts            # Auth state (user, accessToken, isAuthenticated)
│
├── types/                       # Type definitions (mirror backend)
│   ├── api.types.ts             # ApiResponse, ApiError, PaginationMeta
│   ├── auth.types.ts            # User, LoginRequest, RegisterRequest, dll.
│   └── entities/                # Entity types per modul
│       ├── product.types.ts
│       ├── customer.types.ts
│       └── ...
│
├── lib/
│   └── query-client.ts          # Konfigurasi TanStack Query client
│
├── providers/
│   └── query-provider.tsx       # TanStack QueryClientProvider wrapper
│
└── middleware.ts                 # Next.js middleware untuk route protection
```

### 1.2 Aturan Penamaan

| Jenis File | Konvensi | Contoh |
|------------|----------|--------|
| Service | `<modul>.service.ts` | `auth.service.ts` |
| Query hook | `use-<modul>-queries.ts` | `use-product-queries.ts` |
| Type | `<modul>.types.ts` | `product.types.ts` |
| Zustand store | `<modul>.store.ts` | `auth.store.ts` |

---

## 2. API Client Layer

### 2.1 Fetch Wrapper (`src/services/api-client.ts`)

API client adalah **singleton** yang menangani:
- Base URL configuration
- Access token injection via `Authorization` header
- Auto-refresh token saat mendapat 401
- Response normalization
- Error handling yang konsisten

```typescript
// src/services/api-client.ts

import { useAuthStore } from "@/stores/auth.store";
import type { ApiResponse, ApiErrorResponse } from "@/types/api.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1";

// Flag untuk mencegah race condition saat multiple 401 bersamaan
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

class ApiClientError extends Error {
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
  if (isRefreshing && refreshPromise) {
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
    ...( customHeaders as Record<string, string> ),
  };

  // Jangan set Content-Type untuk FormData (browser otomatis set boundary)
  if (!(restOptions.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Inject access token dari Zustand store
  if (!skipAuth) {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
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
      headers["Authorization"] = `Bearer ${newToken}`;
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
      errorBody.error?.code || "UNKNOWN_ERROR",
      errorBody.error?.message || "Terjadi kesalahan",
      errorBody.error?.details,
    );
  }

  return result as ApiResponse<T>;
}
```

### 2.2 Aturan API Client

1. **SELALU** gunakan `credentials: "include"` — ini mengirim httpOnly cookie secara otomatis.
2. **JANGAN** menambahkan `refreshToken` secara manual di header atau body — cookie browser menanganinya.
3. **JANGAN** menyimpan access token di localStorage/sessionStorage/cookie yang bisa dibaca JS.
4. Untuk endpoint public (login, register, dll.), gunakan `skipAuth: true`.
5. Untuk upload file, kirim `FormData` — jangan set `Content-Type` manual (browser set boundary otomatis).
6. Error dari API client HARUS di-throw sebagai `ApiClientError` — agar bisa ditangkap oleh TanStack Query.

---

## 3. Type Contracts (Mirror Backend)

### 3.1 API Types (`src/types/api.types.ts`)

```typescript
// Mirror dari service/src/common/interfaces/response.interface.ts

export interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Query params standar untuk list endpoint
export interface ListQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  include?: boolean;
}
```

### 3.2 Auth Types (`src/types/auth.types.ts`)

```typescript
// Mirror dari service/src/modules/auth/dto/

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: string | null;
  isActive: boolean;
  avatarUrl: string | null;
  phoneNumber: string | null;
  createdAt: string;
  updatedAt: string;
  roles: Role[];
  permissions: string[];
}

export interface Role {
  id: number;
  name: string;
  code: string;
  description: string | null;
}

export interface VerifyEmailRequest { token: string; }
export interface ResendVerificationRequest { email: string; }
export interface ForgotPasswordRequest { email: string; }
export interface ResetPasswordRequest { token: string; newPassword: string; confirmPassword: string; }
export interface ChangePasswordRequest { currentPassword: string; newPassword: string; confirmPassword: string; }
export interface UpdateProfileRequest { name?: string; phoneNumber?: string; }
```

### 3.3 Entity Types (`src/types/entities/`)

Buat satu file per modul. Contoh untuk products:

```typescript
// src/types/entities/product.types.ts
export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  unit: string;
  description: string | null;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  materials?: ProductMaterial[];
}

export interface ProductMaterial {
  id: string;
  rawMaterialId: string;
  quantity: number;
  unit: string;
  notes: string | null;
  rawMaterial: RawMaterial;
}
```

### 3.4 Aturan Type

1. **JANGAN** import type langsung dari `service/` — selalu mirror manual di `src/types/`.
2. Date fields dari backend diterima sebagai `string` (ISO 8601) di frontend.
3. Update type file saat ada perubahan schema di backend.
4. Gunakan `interface` untuk data shapes, `type` untuk unions/aliases.

---

## 4. Auth Store (Zustand)

### 4.1 Implementasi (`src/stores/auth.store.ts`)

```typescript
import { create } from "zustand";
import type { UserProfile } from "@/types/auth.types";

interface AuthState {
  // State
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setAuth: (user: UserProfile, accessToken: string) => void;
  setAccessToken: (token: string) => void;
  setUser: (user: UserProfile) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user, accessToken) =>
    set({ user, accessToken, isAuthenticated: true, isLoading: false }),

  setAccessToken: (accessToken) =>
    set({ accessToken }),

  setUser: (user) =>
    set({ user }),

  setLoading: (isLoading) =>
    set({ isLoading }),

  logout: () =>
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    }),
}));
```

### 4.2 Aturan Auth Store

1. **Access token HANYA disimpan di Zustand** (memory) — hilang saat refresh halaman, di-restore via silent refresh.
2. **JANGAN** persist auth store ke localStorage — ini sengaja untuk keamanan.
3. Saat aplikasi mount, lakukan **silent refresh** (`POST /auth/refresh`) untuk restore session.
4. Saat `logout()` dipanggil, state langsung di-clear di memory — backend menangani revoke token via cookie.

---

## 5. TanStack Query Setup

### 5.1 Query Client Configuration (`src/lib/query-client.ts`)

```typescript
import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Jangan refetch otomatis saat window focus (bisa di-enable per query)
        refetchOnWindowFocus: false,
        // Retry 1x untuk network error, 0 untuk 4xx error
        retry: (failureCount, error) => {
          if (error instanceof Error && "statusCode" in error) {
            const statusCode = (error as any).statusCode;
            // Jangan retry untuk client error (4xx)
            if (statusCode >= 400 && statusCode < 500) return false;
          }
          return failureCount < 1;
        },
        // Data dianggap fresh selama 30 detik
        staleTime: 30 * 1000,
        // Cache disimpan 5 menit setelah tidak digunakan
        gcTime: 5 * 60 * 1000,
      },
      mutations: {
        // Retry 0 untuk mutations (create/update/delete harus eksplisit)
        retry: false,
      },
    },
  });
}
```

### 5.2 Query Provider (`src/providers/query-provider.tsx`)

```typescript
"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState } from "react";
import { createQueryClient } from "@/lib/query-client";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
```

> **Integrasi:** Tambahkan `<QueryProvider>` di root layout (`src/app/layout.tsx`) yang membungkus children.

### 5.3 Dependency yang Dibutuhkan

```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
```

### 5.4 Aturan TanStack Query

1. **SELALU** gunakan TanStack Query untuk data fetching — JANGAN `useEffect` + `fetch` + `useState`.
2. **Query key** harus deskriptif dan hierarchical: `["products", "list", { page, search }]` atau `["products", "detail", id]`.
3. **Invalidate** cache setelah mutation berhasil: `queryClient.invalidateQueries({ queryKey: ["products"] })`.
4. Gunakan `enabled` option untuk conditional fetching (misal: hanya fetch jika user authenticated).
5. Untuk optimistic update, gunakan `onMutate` + `onError` rollback pattern.
6. **JANGAN** meng-cache data sensitif (profile, permissions) lebih dari 1 menit.

---

## 6. Auth Service & Hooks

### 6.1 Auth Service (`src/services/auth.service.ts`)

```typescript
import { apiClient } from "./api-client";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserProfile,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  UpdateProfileRequest,
  VerifyEmailRequest,
  ResendVerificationRequest,
} from "@/types/auth.types";

export const authService = {
  login: (data: LoginRequest) =>
    apiClient<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  register: (data: RegisterRequest) =>
    apiClient<{ message: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  verifyEmail: (data: VerifyEmailRequest) =>
    apiClient<{ message: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  resendVerification: (data: ResendVerificationRequest) =>
    apiClient<{ message: string }>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  refresh: () =>
    apiClient<{ accessToken: string }>("/auth/refresh", {
      method: "POST",
      skipAuth: true,
    }),

  logout: () =>
    apiClient<{ message: string }>("/auth/logout", {
      method: "POST",
      skipAuth: true,
    }),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
      skipAuth: true,
    }),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProfile: () =>
    apiClient<UserProfile>("/auth/me"),

  updateProfile: (data: UpdateProfileRequest, avatar?: File) => {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.phoneNumber) formData.append("phoneNumber", data.phoneNumber);
    if (avatar) formData.append("avatar", avatar);

    return apiClient<UserProfile>("/auth/profile", {
      method: "PATCH",
      body: formData,
    });
  },
};
```

### 6.2 Auth Query Hooks (`src/hooks/queries/use-auth-queries.ts`)

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth.store";
import { authService } from "@/services/auth.service";
import type { LoginRequest, RegisterRequest } from "@/types/auth.types";

// Query keys
export const authKeys = {
  all: ["auth"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
};

// Hook: Ambil profil user (silent refresh + load profile saat mount)
export function useProfile() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: authKeys.profile(),
    queryFn: async () => {
      const result = await authService.getProfile();
      return result.data;
    },
    enabled: isAuthenticated,
    staleTime: 60 * 1000, // 1 menit — data sensitif, jangan terlalu lama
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

        // 2. Ambil profile dengan token baru
        // Set token dulu agar getProfile bisa pakai token
        useAuthStore.getState().setAccessToken(accessToken);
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
```

### 6.3 Aturan Auth

1. **Silent refresh WAJIB** dijalankan saat aplikasi mount — ini me-restore session dari cookie.
2. Saat logout, **WAJIB** panggil `queryClient.clear()` — hapus semua cached data.
3. Login response langsung di-set ke Zustand store DAN di-pre-populate ke query cache profile.
4. Profile query hanya aktif jika `isAuthenticated === true`.
5. **JANGAN** expose refresh token di mana pun di kode frontend.

---

## 7. CRUD Service & Query Factory

### 7.1 CRUD Service Factory (`src/services/crud.service.ts`)

```typescript
import { apiClient } from "./api-client";
import type { ApiResponse, ListQueryParams, PaginationMeta } from "@/types/api.types";

export interface ListResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export function createCrudService<
  TEntity,
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TEntity>,
  TQuery extends ListQueryParams = ListQueryParams,
>(resource: string) {
  const basePath = `/${resource}`;

  return {
    getAll: (params?: TQuery) => {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            searchParams.set(key, String(value));
          }
        });
      }
      const queryString = searchParams.toString();
      const url = queryString ? `${basePath}?${queryString}` : basePath;
      return apiClient<ListResponse<TEntity>>(url);
    },

    getById: (id: string) =>
      apiClient<TEntity>(`${basePath}/${id}`),

    create: (data: TCreate) =>
      apiClient<TEntity>(basePath, {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (id: string, data: TUpdate) =>
      apiClient<TEntity>(`${basePath}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      apiClient<{ message: string }>(`${basePath}/${id}`, {
        method: "DELETE",
      }),
  };
}

// Contoh penggunaan:
// export const productService = createCrudService<Product, CreateProduct, UpdateProduct>("products");
// export const customerService = createCrudService<Customer>("customers");
```

### 7.2 CRUD Query Hook Factory (`src/hooks/queries/use-crud-queries.ts`)

```typescript
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { createCrudService, type ListResponse } from "@/services/crud.service";
import type { ListQueryParams } from "@/types/api.types";

export function createCrudQueries<
  TEntity extends { id: string },
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TEntity>,
  TQuery extends ListQueryParams = ListQueryParams,
>(resource: string) {
  const service = createCrudService<TEntity, TCreate, TUpdate, TQuery>(resource);

  const queryKeys = {
    all: [resource] as const,
    lists: () => [...queryKeys.all, "list"] as const,
    list: (params?: TQuery) => [...queryKeys.lists(), params] as const,
    details: () => [...queryKeys.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.details(), id] as const,
  };

  // Hook: List dengan pagination
  function useList(params?: TQuery, options?: Partial<UseQueryOptions>) {
    return useQuery({
      queryKey: queryKeys.list(params),
      queryFn: async () => {
        const result = await service.getAll(params);
        return result.data;
      },
      ...options,
    });
  }

  // Hook: Detail by ID
  function useDetail(id: string, options?: Partial<UseQueryOptions>) {
    return useQuery({
      queryKey: queryKeys.detail(id),
      queryFn: async () => {
        const result = await service.getById(id);
        return result.data;
      },
      enabled: !!id,
      ...options,
    });
  }

  // Hook: Create
  function useCreate() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (data: TCreate) => {
        const result = await service.create(data);
        return result.data;
      },
      onSuccess: () => {
        // Invalidate semua list cache untuk resource ini
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      },
    });
  }

  // Hook: Update
  function useUpdate() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: TUpdate }) => {
        const result = await service.update(id, data);
        return result.data;
      },
      onSuccess: (_data, variables) => {
        // Invalidate list + detail spesifik
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: queryKeys.detail(variables.id),
        });
      },
    });
  }

  // Hook: Delete
  function useDelete() {
    const queryClient = useQueryClient();

    return useMutation({
      mutationFn: async (id: string) => {
        const result = await service.delete(id);
        return result.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.lists() });
      },
    });
  }

  return {
    queryKeys,
    useList,
    useDetail,
    useCreate,
    useUpdate,
    useDelete,
    service, // Expose service langsung jika dibutuhkan
  };
}

// Contoh penggunaan:
// const productQueries = createCrudQueries<Product, CreateProduct, UpdateProduct>("products");
// export const { useList: useProducts, useDetail: useProduct, useCreate: useCreateProduct } = productQueries;
```

### 7.3 Contoh Penggunaan di Halaman

```typescript
// src/app/(main)/dashboard/products/_components/products-table.tsx
"use client";

import { createCrudQueries } from "@/hooks/queries/use-crud-queries";
import type { Product } from "@/types/entities/product.types";

const productQueries = createCrudQueries<Product>("products");

export function ProductsTable() {
  const { data, isLoading, error } = productQueries.useList({
    page: 1,
    limit: 10,
    sort: "createdAt",
    order: "desc",
  });

  const deleteMutation = productQueries.useDelete();

  if (isLoading) return <TableSkeleton />;
  if (error) return <ErrorState error={error} />;

  const products = data?.data ?? [];
  const meta = data?.meta;

  return (
    <>
      <DataTable data={products} columns={columns} />
      {meta && <Pagination meta={meta} />}
    </>
  );
}
```

### 7.4 Aturan CRUD

1. Gunakan `createCrudQueries` untuk modul standar — JANGAN buat query hooks manual per modul kecuali ada kebutuhan khusus.
2. Setiap `useMutation` yang berhasil WAJIB invalidate cache terkait.
3. Jika modul punya endpoint non-standar (misal `PUT /products/:id/materials`), tambahkan sebagai method tambahan di service, bukan di factory.
4. Query key HARUS mengikuti pola hierarchical: `[resource, "list", params]` atau `[resource, "detail", id]`.

---

## 8. Route Protection

### 8.1 Middleware (`src/middleware.ts`)

```typescript
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicPaths = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password", "/auth/verify-email"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cek apakah path adalah public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Cek keberadaan refresh token cookie sebagai indikator session
  // (Access token di memory, jadi kita cek cookie sebagai fallback)
  const hasRefreshToken = request.cookies.has("refreshToken");

  // Jika sudah login dan akses halaman auth → redirect ke dashboard
  if (isPublicPath && hasRefreshToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Jika belum login dan akses halaman protected → redirect ke login
  if (!isPublicPath && !hasRefreshToken && pathname.startsWith("/dashboard")) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
```

### 8.2 Auth Layout Guard (Client-side)

```typescript
// src/app/(main)/dashboard/layout.tsx — tambahkan di layout dashboard
"use client";

import { useSilentRefresh } from "@/hooks/queries/use-auth-queries";
import { useAuthStore } from "@/stores/auth.store";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuthStore();
  useSilentRefresh(); // Jalankan silent refresh saat mount

  if (isLoading) {
    return <FullPageLoader />; // Tampilkan loading saat cek session
  }

  return <>{children}</>;
}
```

### 8.3 Aturan Route Protection

1. **Double protection:** Middleware (server-side, cek cookie) + AuthGuard (client-side, cek token).
2. Middleware adalah **garis pertahanan pertama** — cepat, tapi hanya cek keberadaan cookie (bukan validitas).
3. AuthGuard adalah **garis pertahanan kedua** — melakukan silent refresh dan validasi token sebenarnya.
4. Halaman public auth (login, register, dll.) WAJIB redirect ke dashboard jika user sudah login.
5. Simpan `callbackUrl` di query param agar user di-redirect kembali setelah login.

---

## 9. Environment Configuration

### 9.1 Environment Variables

```bash
# client/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

### 9.2 Aturan

1. **HANYA** `NEXT_PUBLIC_API_URL` yang boleh di-expose ke client — prefix `NEXT_PUBLIC_` wajib.
2. **JANGAN** menyimpan secret (JWT secret, DB URL) di environment frontend.
3. Di production, ganti URL ke domain API yang sebenarnya.

---

## 10. Standar Keamanan Frontend

### 10.1 Checklist Keamanan

| Aspek | Implementasi | Status |
|-------|-------------|--------|
| XSS: Token storage | Access token di memory (Zustand), BUKAN localStorage | Wajib |
| XSS: Cookie | Refresh token di httpOnly cookie (tidak bisa diakses JS) | Wajib |
| CSRF: Cookie | `sameSite: "strict"` + `credentials: "include"` | Wajib |
| Token rotation | Refresh token di-rotate setiap kali dipakai | Wajib |
| Auto-logout | Clear state + cache saat refresh token expired | Wajib |
| Input sanitization | Zod validation di frontend + backend (double validation) | Wajib |
| Error exposure | JANGAN tampilkan stack trace atau detail teknis ke user | Wajib |
| Sensitive cache | Profile & permission cache ≤ 1 menit staleTime | Wajib |

### 10.2 Hal yang DILARANG

1. ❌ Menyimpan token di `localStorage` atau `sessionStorage`
2. ❌ Menyimpan token di cookie yang bisa dibaca JavaScript (`document.cookie`)
3. ❌ Mengirim refresh token via header atau body request
4. ❌ Menampilkan error detail teknis (stack trace) di UI produksi
5. ❌ Meng-cache data user/permission lebih dari 1 menit
6. ❌ Menggunakan `eval()`, `innerHTML`, atau `dangerouslySetInnerHTML` dengan data dari API
7. ❌ Log access token atau data sensitif ke console di production

---

## 11. Alur Implementasi (Urutan)

Saat menerima instruksi untuk mengintegrasikan fitur baru, ikuti urutan ini:

### Langkah 1: Persiapan (Sekali saja, pertama kali)
1. Install dependency: `npm install @tanstack/react-query @tanstack/react-query-devtools`
2. Buat `src/types/api.types.ts`
3. Buat `src/services/api-client.ts`
4. Buat `src/stores/auth.store.ts`
5. Buat `src/lib/query-client.ts` + `src/providers/query-provider.tsx`
6. Tambahkan `QueryProvider` di root layout
7. Buat `.env.local` dengan `NEXT_PUBLIC_API_URL`

### Langkah 2: Auth Integration
1. Buat `src/types/auth.types.ts`
2. Buat `src/services/auth.service.ts`
3. Buat `src/hooks/queries/use-auth-queries.ts`
4. Hubungkan LoginForm ke `useLogin()` mutation
5. Hubungkan RegisterForm ke `useRegister()` mutation
6. Tambahkan silent refresh di dashboard layout
7. Tambahkan middleware route protection

### Langkah 3: Per Modul CRUD
1. Buat `src/types/entities/<modul>.types.ts`
2. Buat service + query hooks via `createCrudQueries`
3. Hubungkan DataTable ke `useList()` query
4. Hubungkan form Create/Edit ke `useCreate()` / `useUpdate()` mutation
5. Hubungkan tombol Delete ke `useDelete()` mutation

---

## 12. Referensi Cepat

| Kebutuhan | Pattern |
|-----------|---------|
| Fetch data list | `createCrudQueries<T>(resource).useList(params)` |
| Fetch detail | `createCrudQueries<T>(resource).useDetail(id)` |
| Create data | `createCrudQueries<T>(resource).useCreate()` |
| Update data | `createCrudQueries<T>(resource).useUpdate()` |
| Delete data | `createCrudQueries<T>(resource).useDelete()` |
| Login | `useLogin()` dari `use-auth-queries.ts` |
| Logout | `useLogout()` dari `use-auth-queries.ts` |
| Cek session | `useSilentRefresh()` di dashboard layout |
| Ambil profil | `useProfile()` dari `use-auth-queries.ts` |
| API call custom | `apiClient<T>(endpoint, options)` |
| Upload file | Kirim `FormData` ke `apiClient` (jangan set Content-Type) |
