import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { systemSettingsService } from "@/services/system-settings.service";
import type { UpdateSystemSettingRequest } from "@/types/system-settings.types";

export const systemSettingsKeys = {
  all: ["system-settings"] as const,
  details: () => [...systemSettingsKeys.all, "detail"] as const,
};

export function useSystemSettings() {
  return useQuery({
    queryKey: systemSettingsKeys.details(),
    queryFn: async () => {
      const res = await systemSettingsService.getSettings();
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSystemSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      data,
      logoFile,
      faviconFile,
    }: {
      data: UpdateSystemSettingRequest;
      logoFile?: File;
      faviconFile?: File;
    }) => {
      const res = await systemSettingsService.updateSettings(data, logoFile, faviconFile);
      return res.data;
    },
    onSuccess: (updatedData) => {
      queryClient.setQueryData(systemSettingsKeys.details(), updatedData);
    },
  });
}
