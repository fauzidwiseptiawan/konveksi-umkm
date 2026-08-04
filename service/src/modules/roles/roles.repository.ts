import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import type { CreateRoleDto } from "./dto/create-role.dto";
import type { UpdateRoleDto } from "./dto/update-role.dto";

@Injectable()
export class RolesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.role.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        permissions: {
          select: {
            id: true,
            name: true,
            code: true,
            module: true,
            action: true,
          },
        },
        _count: {
          select: { users: true },
        },
      },
    });
  }

  async findAllPermissions() {
    return this.prisma.permission.findMany({
      where: { isActive: true },
      orderBy: [{ module: "asc" }, { code: "asc" }],
    });
  }

  async findById(id: string) {
    return this.prisma.role.findUnique({
      where: { id },
      include: {
        permissions: true,
        _count: { select: { users: true } },
      },
    });
  }

  async findByCode(code: string) {
    return this.prisma.role.findUnique({
      where: { code },
    });
  }

  async create(dto: CreateRoleDto) {
    return this.prisma.role.create({
      data: {
        name: dto.name,
        code: dto.code,
        description: dto.description,
        permissions: {
          connect: dto.permissionCodes.map((code) => ({ code })),
        },
      },
      include: {
        permissions: true,
        _count: { select: { users: true } },
      },
    });
  }

  async update(id: string, dto: UpdateRoleDto) {
    const data: any = {
      ...(dto.name ? { name: dto.name } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
    };

    if (dto.permissionCodes) {
      data.permissions = {
        set: dto.permissionCodes.map((code) => ({ code })),
      };
    }

    return this.prisma.role.update({
      where: { id },
      data,
      include: {
        permissions: true,
        _count: { select: { users: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.role.delete({
      where: { id },
    });
  }
}
