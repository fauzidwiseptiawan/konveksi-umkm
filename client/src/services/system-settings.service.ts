import type { SystemSetting, UpdateSystemSettingRequest } from "@/types/system-settings.types";
import { apiClient } from "./api-client";

export const systemSettingsService = {
  getSettings: () => apiClient<SystemSetting>("/system-settings"),

  updateSettings: (data: UpdateSystemSettingRequest, logoFile?: File, faviconFile?: File) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });

    if (logoFile) {
      formData.append("logo", logoFile);
    }
    if (faviconFile) {
      formData.append("favicon", faviconFile);
    }

    return apiClient<SystemSetting>("/system-settings", {
      method: "PATCH",
      body: formData,
    });
  },
};
