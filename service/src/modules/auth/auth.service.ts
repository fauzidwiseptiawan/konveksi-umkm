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

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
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

    const payload = { sub: user.id, email: user.email };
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
}
