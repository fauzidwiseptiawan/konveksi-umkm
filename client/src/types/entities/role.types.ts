export interface PermissionItem {
  id: string;
  name: string;
  code: string;
  module: string;
  action: string;
  isActive?: boolean;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
  permissions: PermissionItem[];
  _count?: {
    users: number;
  };
}

export interface CreateRoleInput {
  name: string;
  code: string;
  description?: string;
  permissionCodes: string[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  permissionCodes?: string[];
}
