import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { User } from "@prisma/client";

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          include: {
            permissions: true,
          },
        },
      },
    });
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        roles: {
          connectOrCreate: {
            where: { code: "public" },
            create: {
              name: "Public User",
              code: "public",
              description:
                "Default role for registered public users with no admin access",
            },
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      passwordHash: string;
      emailVerifiedAt: Date | null;
      isActive: boolean;
      avatarUrl: string | null;
      phoneNumber: string | null;
    }>,
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async findUserWithRolesAndPermissions(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
        isActive: true,
        avatarUrl: true,
        phoneNumber: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: {
            id: true,
            name: true,
            code: true,
            description: true,
            permissions: {
              where: { isActive: true },
              select: {
                id: true,
                name: true,
                code: true,
                module: true,
                action: true,
              },
            },
          },
        },
      },
    });
  }
}
