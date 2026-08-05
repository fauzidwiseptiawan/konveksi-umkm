import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { Prisma, User } from "@prisma/client";

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.UserFindManyArgs) {
    return this.prisma.user.findMany({
      ...args,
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
          },
        },
      },
    });
  }

  async count(where: Prisma.UserWhereInput) {
    return this.prisma.user.count({ where });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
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

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    phoneNumber?: string | null;
    avatarUrl?: string | null;
    isActive?: boolean;
    roleIds?: string[];
  }) {
    const roleIds = data.roleIds && data.roleIds.length > 0 ? data.roleIds : undefined;

    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        phoneNumber: data.phoneNumber,
        avatarUrl: data.avatarUrl,
        isActive: data.isActive ?? true,
        roles: roleIds
          ? { connect: roleIds.map((id) => ({ id })) }
          : {
              connectOrCreate: {
                where: { code: "staff" },
                create: {
                  name: "Staff Konveksi",
                  code: "staff",
                  description: "Staf operasional konveksi",
                },
              },
            },
      },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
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
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      email?: string;
      passwordHash?: string;
      emailVerifiedAt?: Date | null;
      isActive?: boolean;
      avatarUrl?: string | null;
      phoneNumber?: string | null;
      roleIds?: string[];
    },
  ) {
    const { roleIds, ...rest } = data;

    return this.prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(roleIds && {
          roles: {
            set: roleIds.map((rId) => ({ id: rId })),
          },
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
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
          },
        },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async findUserWithRolesAndPermissions(id: string) {
    return this.findById(id);
  }
}
