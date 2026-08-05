import type { ListQueryParams } from "@/types/api.types";
import type {
  CreateDesignInput,
  Design,
  SaveDesignPlacementInput,
  UpdateDesignStatusInput,
} from "@/types/entities/design.types";

import { apiClient } from "./api-client";

export const designsService = {
  getAll: async (params?: ListQueryParams) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    const url = queryString ? `/designs?${queryString}` : "/designs";
    return apiClient<Design[]>(url);
  },

  getById: async (id: string) => {
    return apiClient<Design>(`/designs/${id}`);
  },

  create: async (data: CreateDesignInput) => {
    return apiClient<Design>("/designs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  uploadRevision: async (id: string, file: File, notes?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (notes) formData.append("notes", notes);

    return apiClient<Design>(`/designs/${id}/revisions`, {
      method: "POST",
      body: formData,
    });
  },

  uploadVector: async (id: string, file: File, notes?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (notes) formData.append("notes", notes);

    return apiClient<Design>(`/designs/${id}/upload-vector`, {
      method: "POST",
      body: formData,
    });
  },

  savePlacement: async (
    revisionId: string,
    data: SaveDesignPlacementInput,
  ) => {
    return apiClient<Design>(`/designs/revisions/${revisionId}/placement`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  changeStatus: async (id: string, input: UpdateDesignStatusInput) => {
    return apiClient<Design>(`/designs/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  delete: async (id: string) => {
    return apiClient<{ message: string }>(`/designs/${id}`, {
      method: "DELETE",
    });
  },
};
