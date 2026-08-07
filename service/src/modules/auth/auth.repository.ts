import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  // --- Email Verification Tokens ---
  async createEmailVerificationToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.emailVerificationToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidEmailVerificationToken(tokenHash: string) {
    return this.prisma.emailVerificationToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async markEmailVerificationTokenUsed(id: string) {
    return this.prisma.emailVerificationToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidateUserEmailVerificationTokens(userId: string) {
    return this.prisma.emailVerificationToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }

  // --- Password Reset Tokens ---
  async createPasswordResetToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.passwordResetToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidPasswordResetToken(tokenHash: string) {
    return this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async markPasswordResetTokenUsed(id: string) {
    return this.prisma.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidateUserPasswordResetTokens(userId: string) {
    return this.prisma.passwordResetToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }

  // --- Refresh Tokens ---
  async createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.refreshToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async revokeRefreshToken(id: string) {
    return this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserRefreshTokens(userId: string) {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  // --- Customer Refresh Tokens ---
  async createCustomerRefreshToken(data: {
    customerId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.customerRefreshToken.create({
      data: {
        customerId: data.customerId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidCustomerRefreshToken(tokenHash: string) {
    return this.prisma.customerRefreshToken.findFirst({
      where: {
        tokenHash,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async revokeCustomerRefreshToken(id: string) {
    return this.prisma.customerRefreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  }

  // --- Customer Email Verification Tokens ---
  async createCustomerEmailVerificationToken(data: {
    customerId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.customerEmailVerificationToken.create({
      data: {
        customerId: data.customerId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidCustomerEmailVerificationToken(tokenHash: string) {
    return this.prisma.customerEmailVerificationToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async markCustomerEmailVerificationTokenUsed(id: string) {
    return this.prisma.customerEmailVerificationToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  // --- Customer Password Reset Tokens ---
  async createCustomerPasswordResetToken(data: {
    customerId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.customerPasswordResetToken.create({
      data: {
        customerId: data.customerId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findValidCustomerPasswordResetToken(tokenHash: string) {
    return this.prisma.customerPasswordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async markCustomerPasswordResetTokenUsed(id: string) {
    return this.prisma.customerPasswordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }

  async invalidateCustomerPasswordResetTokens(customerId: string) {
    return this.prisma.customerPasswordResetToken.updateMany({
      where: { customerId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }
}
