import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import * as crypto from "crypto";
import { UsersService } from "../users/users.service";
import { MailService } from "../mail/mail.service";
import { AuthRepository } from "./auth.repository";
import { RegisterDto } from "./dto/register.schema";
import { LoginDto } from "./dto/login.schema";
import { VerifyEmailDto } from "./dto/verify-email.schema";
import { ResendVerificationDto } from "./dto/resend-verification.schema";
import { ForgotPasswordDto } from "./dto/forgot-password.schema";
import { ResetPasswordDto } from "./dto/reset-password.schema";
import { ChangePasswordDto } from "./dto/change-password.schema";
import { UpdateProfileDto } from "./dto/update-profile.schema";
import { StorageUtil } from "../../common/utils/storage.util";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  private generateRandomToken(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  // 1. Register
  async register(dto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException("Email is already registered");
    }

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.usersService.createUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await this.authRepository.createEmailVerificationToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendVerificationEmail(user.email, plainToken);

    return {
      message:
        "Registration successful. Please check your email to verify your account.",
    };
  }

  // 2. Verify Email
  async verifyEmail(dto: VerifyEmailDto) {
    const tokenHash = this.hashToken(dto.token);
    const verificationToken =
      await this.authRepository.findValidEmailVerificationToken(tokenHash);

    if (!verificationToken) {
      throw new BadRequestException("Invalid or expired verification token");
    }

    await this.usersService.updateUser(verificationToken.userId, {
      emailVerifiedAt: new Date(),
    });

    await this.authRepository.markEmailVerificationTokenUsed(
      verificationToken.id,
    );

    return { message: "Email verified successfully." };
  }

  // 3. Resend Verification
  async resendVerification(dto: ResendVerificationDto) {
    const genericResponse = {
      message:
        "If the email is registered and unverified, a verification link has been sent.",
    };

    const user = await this.usersService.findByEmail(dto.email);
    if (!user || user.emailVerifiedAt) {
      return genericResponse;
    }

    await this.authRepository.invalidateUserEmailVerificationTokens(user.id);

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.authRepository.createEmailVerificationToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendVerificationEmail(user.email, plainToken);

    return genericResponse;
  }

  // 4. Login
  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      dto.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!user.emailVerifiedAt) {
      throw new ForbiddenException("Email not verified");
    }

    if (!user.isActive) {
      throw new ForbiddenException("Account disabled");
    }

    const payload = { sub: user.id, email: user.email, aud: "staff" };
    const accessToken = await this.jwtService.signAsync(payload);

    const plainRefreshToken = crypto.randomBytes(64).toString("hex");
    const tokenHash = this.hashToken(plainRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const userProfile = await this.usersService.getUserProfile(user.id);

    return {
      accessToken,
      refreshTokenPlain: plainRefreshToken,
      user: {
        id: userProfile.id,
        name: userProfile.name,
        email: userProfile.email,
        roles: userProfile.roles,
        permissions: userProfile.permissions,
      },
    };
  }

  // 5. Refresh Token
  async refresh(refreshTokenPlain: string) {
    if (!refreshTokenPlain) {
      throw new UnauthorizedException("Refresh token missing");
    }

    const tokenHash = this.hashToken(refreshTokenPlain);
    const existingToken =
      await this.authRepository.findValidRefreshToken(tokenHash);

    if (!existingToken) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    // Revoke current token (Rotating refresh token)
    await this.authRepository.revokeRefreshToken(existingToken.id);

    // Verify user is active
    const user = await this.usersService.findById(existingToken.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException("User account is invalid or inactive");
    }

    // Generate new refresh token
    const newPlainRefreshToken = crypto.randomBytes(64).toString("hex");
    const newTokenHash = this.hashToken(newPlainRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash: newTokenHash,
      expiresAt,
    });

    // Generate new access token
    const payload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      newRefreshTokenPlain: newPlainRefreshToken,
    };
  }

  // 6. Logout
  async logout(refreshTokenPlain?: string) {
    if (refreshTokenPlain) {
      const tokenHash = this.hashToken(refreshTokenPlain);
      const token = await this.authRepository.findValidRefreshToken(tokenHash);
      if (token) {
        await this.authRepository.revokeRefreshToken(token.id);
      }
    }
    return { message: "Logged out successfully." };
  }

  // 7. Forgot Password
  async forgotPassword(dto: ForgotPasswordDto) {
    const genericResponse = {
      message:
        "If the email is registered, a password reset link has been sent.",
    };

    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      return genericResponse;
    }

    await this.authRepository.invalidateUserPasswordResetTokens(user.id);

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.authRepository.createPasswordResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendPasswordResetEmail(user.email, plainToken);

    return genericResponse;
  }

  // 8. Reset Password
  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const resetToken =
      await this.authRepository.findValidPasswordResetToken(tokenHash);

    if (!resetToken) {
      throw new BadRequestException("Invalid or expired password reset token");
    }

    const newPasswordHash = await argon2.hash(dto.newPassword);
    await this.usersService.updateUser(resetToken.userId, {
      passwordHash: newPasswordHash,
    });

    await this.authRepository.markPasswordResetTokenUsed(resetToken.id);
    await this.authRepository.revokeAllUserRefreshTokens(resetToken.userId);

    return {
      message:
        "Password reset successfully. Please log in with your new password.",
    };
  }

  // 9. Change Password
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      dto.currentPassword,
    );
    if (!isPasswordValid) {
      throw new BadRequestException("Incorrect current password");
    }

    const newPasswordHash = await argon2.hash(dto.newPassword);
    await this.usersService.updateUser(userId, {
      passwordHash: newPasswordHash,
    });

    return { message: "Password changed successfully." };
  }

  // 10. Profile / Me
  async getProfile(userId: string) {
    return this.usersService.getUserProfile(userId);
  }

  // 11. Update Profile
  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
    file?: Express.Multer.File,
  ) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const userName = dto.name || user.name;

    return StorageUtil.handleImageUpload({
      newFile: file,
      oldRelativePath: user.avatarUrl,
      subFolder: "avatars",
      fileNamePrefix: userName,
      operation: async (avatarUrl) => {
        const payload = StorageUtil.cleanUndefined({
          name: dto.name,
          phoneNumber: dto.phoneNumber,
          ...(avatarUrl !== undefined && { avatarUrl }),
        });

        await this.usersService.updateUser(userId, payload);
        return this.usersService.getUserProfile(userId);
      },
    });
  }

  // --- Customer Auth Methods ---

  async customerRegister(dto: { name: string; email: string; password: string; phone?: string }) {
    const existing = await this.prisma.customer.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException("Email is already registered as a customer");
    }

    const passwordHash = await argon2.hash(dto.password);
    const customer = await this.prisma.customer.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone || "",
        passwordHash,
        isActive: true,
      },
    });

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.authRepository.createCustomerEmailVerificationToken({
      customerId: customer.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendVerificationEmail(customer.email, plainToken);

    return {
      message: "Customer registration successful. Please check your email to verify your account.",
    };
  }

  async customerVerifyEmail(dto: { token: string }) {
    const tokenHash = this.hashToken(dto.token);
    const verificationToken =
      await this.authRepository.findValidCustomerEmailVerificationToken(tokenHash);

    if (!verificationToken) {
      throw new BadRequestException("Invalid or expired verification token");
    }

    await this.prisma.customer.update({
      where: { id: verificationToken.customerId },
      data: { emailVerifiedAt: new Date() },
    });

    await this.authRepository.markCustomerEmailVerificationTokenUsed(verificationToken.id);

    return { message: "Customer email verified successfully." };
  }

  async customerLogin(dto: LoginDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { email: dto.email },
    });

    if (!customer || !customer.passwordHash) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const isPasswordValid = await argon2.verify(customer.passwordHash, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    if (!customer.isActive || customer.deletedAt) {
      throw new ForbiddenException("Account disabled");
    }

    const payload = { sub: customer.id, email: customer.email, aud: "customer" };
    const accessToken = await this.jwtService.signAsync(payload);

    const plainRefreshToken = crypto.randomBytes(64).toString("hex");
    const tokenHash = this.hashToken(plainRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createCustomerRefreshToken({
      customerId: customer.id,
      tokenHash,
      expiresAt,
    });

    return {
      accessToken,
      refreshTokenPlain: plainRefreshToken,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        photoUrl: customer.photoUrl,
      },
    };
  }

  async customerRefresh(refreshTokenPlain?: string) {
    if (!refreshTokenPlain) {
      throw new UnauthorizedException("Refresh token is required");
    }

    const tokenHash = this.hashToken(refreshTokenPlain);
    const token = await this.authRepository.findValidCustomerRefreshToken(tokenHash);

    if (!token) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: token.customerId },
    });

    if (!customer || !customer.isActive) {
      throw new UnauthorizedException("Customer inactive");
    }

    await this.authRepository.revokeCustomerRefreshToken(token.id);

    const newPlainRefreshToken = crypto.randomBytes(64).toString("hex");
    const newTokenHash = this.hashToken(newPlainRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.authRepository.createCustomerRefreshToken({
      customerId: customer.id,
      tokenHash: newTokenHash,
      expiresAt,
    });

    const payload = { sub: customer.id, email: customer.email, aud: "customer" };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      newRefreshTokenPlain: newPlainRefreshToken,
    };
  }

  async customerLogout(refreshTokenPlain?: string) {
    if (refreshTokenPlain) {
      const tokenHash = this.hashToken(refreshTokenPlain);
      const token = await this.authRepository.findValidCustomerRefreshToken(tokenHash);
      if (token) {
        await this.authRepository.revokeCustomerRefreshToken(token.id);
      }
    }
    return { message: "Customer logged out successfully." };
  }

  async customerForgotPassword(dto: ForgotPasswordDto) {
    const genericResponse = {
      message: "If the email is registered, a password reset link has been sent.",
    };

    const customer = await this.prisma.customer.findUnique({
      where: { email: dto.email },
    });

    if (!customer) {
      return genericResponse;
    }

    await this.authRepository.invalidateCustomerPasswordResetTokens(customer.id);

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.authRepository.createCustomerPasswordResetToken({
      customerId: customer.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendPasswordResetEmail(customer.email, plainToken);

    return genericResponse;
  }

  async customerResetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const resetToken =
      await this.authRepository.findValidCustomerPasswordResetToken(tokenHash);

    if (!resetToken) {
      throw new BadRequestException("Invalid or expired password reset token");
    }

    const newPasswordHash = await argon2.hash(dto.newPassword);
    await this.prisma.customer.update({
      where: { id: resetToken.customerId },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    await this.authRepository.markCustomerPasswordResetTokenUsed(resetToken.id);

    return {
      message: "Password reset successfully. Please log in with your new password.",
    };
  }

  async customerChangePassword(customerId: string, dto: ChangePasswordDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });

    if (!customer || !customer.passwordHash) {
      throw new UnauthorizedException("Customer not found");
    }

    const isPasswordValid = await argon2.verify(
      customer.passwordHash,
      dto.currentPassword,
    );
    if (!isPasswordValid) {
      throw new BadRequestException("Incorrect current password");
    }

    const newPasswordHash = await argon2.hash(dto.newPassword);
    await this.prisma.customer.update({
      where: { id: customerId },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return { message: "Password changed successfully." };
  }

  async customerMe(customerId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        photoUrl: true,
        address: true,
        createdAt: true,
      },
    });

    if (!customer) {
      throw new UnauthorizedException("Customer not found");
    }

    return customer;
  }

  // --- Staff Invite Methods ---

  async inviteStaff(
    dto: { name: string; email: string; roleId?: string },
    adminUserId: string,
  ) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException("Email is already registered as a staff user");
    }

    const tempPassword = crypto.randomBytes(16).toString("hex");
    const passwordHash = await argon2.hash(tempPassword);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        status: "PENDING_ACTIVATION",
        isActive: true,
        createdById: adminUserId,
        ...(dto.roleId && {
          roles: {
            connect: [{ id: dto.roleId }],
          },
        }),
      },
    });

    const plainToken = this.generateRandomToken();
    const tokenHash = this.hashToken(plainToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await this.authRepository.createPasswordResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await this.mailService.sendVerificationEmail(user.email, plainToken);

    return {
      message: "Staff invite sent successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
    };
  }

  async setPasswordStaff(dto: { token: string; newPassword: string }) {
    const tokenHash = this.hashToken(dto.token);
    const resetToken = await this.authRepository.findValidPasswordResetToken(tokenHash);

    if (!resetToken) {
      throw new BadRequestException("Invalid or expired invite token");
    }

    const newPasswordHash = await argon2.hash(dto.newPassword);
    await this.prisma.user.update({
      where: { id: resetToken.userId },
      data: {
        passwordHash: newPasswordHash,
        emailVerifiedAt: new Date(),
        status: "ACTIVE",
      },
    });

    await this.authRepository.markPasswordResetTokenUsed(resetToken.id);

    return { message: "Staff password set successfully. You may now log in." };
  }
}
