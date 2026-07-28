import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { UsersRepository } from "./users.repository";
import { StorageUtil } from "../../common/utils/storage.util";

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly configService: ConfigService,
  ) {}

  async findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  async findById(id: string) {
    return this.usersRepository.findById(id);
  }

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }) {
    return this.usersRepository.create(data);
  }

  async updateUser(
    id: string,
    data: Partial<{
      name: string;
      passwordHash: string;
      emailVerifiedAt: Date | null;
      isActive: boolean;
      avatarUrl: string | null;
      phoneNumber: string | null;
    }>,
  ) {
    return this.usersRepository.update(id, data);
  }

  async getUserProfile(id: string) {
    const user = await this.usersRepository.findUserWithRolesAndPermissions(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    // Extract unique effective permissions across all assigned roles
    const permissionsSet = new Set<string>();
    user.roles.forEach((role) => {
      role.permissions.forEach((permission) => {
        permissionsSet.add(permission.code);
      });
    });

    const roles = user.roles.map((role) => ({
      id: role.id,
      name: role.name,
      code: role.code,
      description: role.description,
    }));

    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:3000";
    const fullAvatarUrl = StorageUtil.getFullUrl(user.avatarUrl, appUrl);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      isActive: user.isActive,
      avatarUrl: fullAvatarUrl,
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      roles,
      permissions: Array.from(permissionsSet),
    };
  }
}
