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

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phoneNumber?: string;
}
