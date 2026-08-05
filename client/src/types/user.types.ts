import type { ListQueryParams } from "./api.types";

export interface RoleSummary {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

export interface UserItem {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt: string | null;
  isActive: boolean;
  avatarUrl: string | null;
  phoneNumber: string | null;
  createdAt: string;
  updatedAt: string;
  roles: RoleSummary[];
}

export interface UserQueryParams extends ListQueryParams {
  roleId?: string;
  isActive?: boolean;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  roleIds: string[];
  isActive?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  phoneNumber?: string;
  roleIds?: string[];
  isActive?: boolean;
}
