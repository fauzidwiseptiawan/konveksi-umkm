import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResendVerificationRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfile,
  VerifyEmailRequest,
} from "@/types/auth.types";

import { apiClient } from "./api-client";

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

  getProfile: () => apiClient<UserProfile>("/auth/me"),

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
