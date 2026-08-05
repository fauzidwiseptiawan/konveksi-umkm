import type { CreateUserRequest, UpdateUserRequest, UserItem, UserQueryParams } from "@/types/user.types";
import type { ListResponse } from "./crud.service";
import { apiClient } from "./api-client";

export const userService = {
  getUsers: (params?: UserQueryParams) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          searchParams.set(key, String(value));
        }
      });
    }
    const queryString = searchParams.toString();
    const url = queryString ? `/users?${queryString}` : "/users";
    return apiClient<UserItem[]>(url);
  },

  getUserById: (id: string) => apiClient<UserItem>(`/users/${id}`),

  createUser: (data: CreateUserRequest, avatarFile?: File) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("password", data.password);
    if (data.phoneNumber) formData.append("phoneNumber", data.phoneNumber);
    if (data.isActive !== undefined) formData.append("isActive", String(data.isActive));

    data.roleIds.forEach((roleId) => {
      formData.append("roleIds", roleId);
    });

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    return apiClient<UserItem>("/users", {
      method: "POST",
      body: formData,
    });
  },

  updateUser: (id: string, data: UpdateUserRequest, avatarFile?: File) => {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.email) formData.append("email", data.email);
    if (data.password && data.password.trim() !== "") formData.append("password", data.password);
    if (data.phoneNumber !== undefined) formData.append("phoneNumber", data.phoneNumber);
    if (data.isActive !== undefined) formData.append("isActive", String(data.isActive));

    if (data.roleIds && data.roleIds.length > 0) {
      data.roleIds.forEach((roleId) => {
        formData.append("roleIds", roleId);
      });
    }

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    return apiClient<UserItem>(`/users/${id}`, {
      method: "PATCH",
      body: formData,
    });
  },

  deleteUser: (id: string) =>
    apiClient<{ message: string }>(`/users/${id}`, {
      method: "DELETE",
    }),
};
