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
