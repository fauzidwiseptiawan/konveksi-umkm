import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Jangan refetch otomatis saat window focus
        refetchOnWindowFocus: false,
        // Retry 1x untuk network error, 0 untuk 4xx error
        retry: (failureCount, error) => {
          if (error instanceof Error && "statusCode" in error) {
            const statusCode = (error as { statusCode: number }).statusCode;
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
