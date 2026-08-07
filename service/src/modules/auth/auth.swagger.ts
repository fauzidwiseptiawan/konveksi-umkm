import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { UserProfileResponseDto } from "./dto/user-profile-response.schema";

export function ApiRegister() {
  return applyDecorators(
    ApiOperation({ summary: "Register a new user account" }),
    ApiResponse({ status: 201, description: "User successfully registered" }),
  );
}

export function ApiVerifyEmail() {
  return applyDecorators(
    ApiOperation({ summary: "Verify user email with token" }),
    ApiResponse({ status: 200, description: "Email successfully verified" }),
  );
}

export function ApiResendVerification() {
  return applyDecorators(
    ApiOperation({ summary: "Resend email verification link" }),
    ApiResponse({
      status: 200,
      description: "Verification email sent if user exists and unverified",
    }),
  );
}

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: "Log in with email and password" }),
    ApiResponse({
      status: 200,
      description:
        "Login successful, returns access token and sets refresh cookie",
    }),
  );
}

export function ApiRefresh() {
  return applyDecorators(
    ApiOperation({
      summary: "Rotate refresh token cookie and issue new access token",
    }),
    ApiResponse({ status: 200, description: "Token refreshed successfully" }),
  );
}

export function ApiLogout() {
  return applyDecorators(
    ApiOperation({ summary: "Log out and revoke refresh token" }),
    ApiResponse({ status: 200, description: "Logged out successfully" }),
  );
}

export function ApiForgotPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Request a password reset link" }),
    ApiResponse({
      status: 200,
      description: "Password reset link sent if email exists",
    }),
  );
}

export function ApiResetPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Reset password using token" }),
    ApiResponse({ status: 200, description: "Password reset successfully" }),
  );
}

export function ApiChangePassword() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Change password for authenticated user" }),
    ApiResponse({ status: 200, description: "Password changed successfully" }),
  );
}

export function ApiGetProfile() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Get profile and effective permissions for current user",
    }),
    ApiResponse({
      status: 200,
      description: "User profile retrieved successfully",
      type: UserProfileResponseDto,
    }),
  );
}

export function ApiUpdateProfile() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "User's full name",
            example: "John Doe",
          },
          phoneNumber: {
            type: "string",
            description: "User's phone number",
            example: "+628123456789",
          },
          avatar: {
            type: "string",
            format: "binary",
            description: "Avatar image file (max 2MB, jpg/png)",
          },
        },
      },
    }),
    ApiOperation({ summary: "Update profile details and upload avatar" }),
    ApiResponse({
      status: 200,
      description: "Profile updated successfully",
      type: UserProfileResponseDto,
    }),
  );
}

// ============================================================
// Staff Authentication Swagger Decorators
// ============================================================

export function ApiStaffInvite() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Undang anggota staff/admin baru ke sistem" }),
    ApiResponse({ status: 201, description: "Undangan staff berhasil dibuat & email aktivasi dikirim" }),
  );
}

export function ApiStaffSetPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Setel kata sandi awal akun staff dari link aktivasi email" }),
    ApiResponse({ status: 200, description: "Kata sandi staff berhasil disetel" }),
  );
}

export function ApiStaffLogin() {
  return applyDecorators(
    ApiOperation({ summary: "Login khusus akun Staff / Admin Konveksi" }),
    ApiResponse({ status: 200, description: "Login staff berhasil, mengembalikan token & cookie" }),
  );
}

export function ApiStaffForgotPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Minta link reset password untuk akun Staff" }),
    ApiResponse({ status: 200, description: "Link reset password dikirim via email staff" }),
  );
}

export function ApiStaffResetPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Reset password akun Staff dengan token" }),
    ApiResponse({ status: 200, description: "Password staff berhasil diperbarui" }),
  );
}

export function ApiStaffChangePassword() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Ubah kata sandi akun Staff yang sedang login" }),
    ApiResponse({ status: 200, description: "Password staff berhasil diubah" }),
  );
}

export function ApiStaffGetProfile() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Dapatkan profil & hak akses wewenang Staff yang sedang login" }),
    ApiResponse({ status: 200, description: "Profil staff berhasil diambil" }),
  );
}

// ============================================================
// Customer Authentication Swagger Decorators
// ============================================================

export function ApiCustomerRegister() {
  return applyDecorators(
    ApiOperation({ summary: "Registrasi akun Pelanggan / Customer baru" }),
    ApiResponse({ status: 201, description: "Registrasi customer berhasil, email verifikasi dikirim" }),
  );
}

export function ApiCustomerVerifyEmail() {
  return applyDecorators(
    ApiOperation({ summary: "Verifikasi email akun Customer menggunakan token" }),
    ApiResponse({ status: 200, description: "Email customer berhasil diverifikasi" }),
  );
}

export function ApiCustomerLogin() {
  return applyDecorators(
    ApiOperation({ summary: "Login akun Pelanggan / Customer" }),
    ApiResponse({ status: 200, description: "Login customer berhasil, mengembalikan access token & set cookie customer_refreshToken" }),
  );
}

export function ApiCustomerRefresh() {
  return applyDecorators(
    ApiOperation({ summary: "Rotasi refresh token & dapatkan access token baru untuk Customer" }),
    ApiResponse({ status: 200, description: "Token customer berhasil diperbarui" }),
  );
}

export function ApiCustomerLogout() {
  return applyDecorators(
    ApiOperation({ summary: "Logout akun Customer & hapus cookie customer_refreshToken" }),
    ApiResponse({ status: 200, description: "Logout customer berhasil" }),
  );
}

export function ApiCustomerForgotPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Minta link reset password untuk Customer" }),
    ApiResponse({ status: 200, description: "Link reset password dikirim via email customer" }),
  );
}

export function ApiCustomerResetPassword() {
  return applyDecorators(
    ApiOperation({ summary: "Reset password akun Customer dengan token" }),
    ApiResponse({ status: 200, description: "Password customer berhasil diperbarui" }),
  );
}

export function ApiCustomerChangePassword() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Ubah kata sandi Customer yang sedang login" }),
    ApiResponse({ status: 200, description: "Password customer berhasil diubah" }),
  );
}

export function ApiCustomerGetProfile() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Dapatkan profil akun Customer yang sedang login" }),
    ApiResponse({ status: 200, description: "Profil customer berhasil diambil" }),
  );
}
