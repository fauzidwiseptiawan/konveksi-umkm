import type { CreateRoleInput, PermissionItem, Role, UpdateRoleInput } from "@/types/entities/role.types";

import { apiClient } from "./api-client";

export const rolesService = {
  getAll: () => apiClient<Role[]>("/roles"),
  getAllPermissions: () => apiClient<PermissionItem[]>("/roles/permissions"),
  getById: (id: string) => apiClient<Role>(`/roles/${id}`),
  create: (data: CreateRoleInput) => apiClient<Role>("/roles", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: UpdateRoleInput) =>
    apiClient<Role>(`/roles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) => apiClient<void>(`/roles/${id}`, { method: "DELETE" }),
};
