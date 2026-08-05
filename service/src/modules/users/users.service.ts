import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { UsersRepository } from "./users.repository";
import { StorageUtil } from "../../common/utils/storage.util";
import { QueryUserInput } from "./dto/query-user.schema";
import { CreateUserInput } from "./dto/create-user.schema";
import { UpdateUserInput } from "./dto/update-user.schema";

export type UserCreatePayload = {
  name?: string;
  email?: string;
  password?: string;
  passwordHash?: string;
  phoneNumber?: string | null;
  roleIds?: string[];
  isActive?: boolean;
};

export type UserUpdatePayload = Partial<UpdateUserInput> & {
  passwordHash?: string;
  emailVerifiedAt?: Date | null;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly configService: ConfigService,
  ) {}

  async findAll(query: QueryUserInput) {
    const { page, limit, sort, order, search, roleId, isActive } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    if (roleId) {
      where.roles = {
        some: { id: roleId },
      };
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: limit,
      }),
      this.repository.count(where),
    ]);

    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:4000";

    const mappedData = data.map((u) => ({
      ...u,
      avatarUrl: StorageUtil.getFullUrl(u.avatarUrl, appUrl),
    }));

    return {
      data: mappedData,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByEmail(email: string) {
    return this.repository.findByEmail(email);
  }

  async findById(id: string) {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:4000";

    return {
      ...user,
      avatarUrl: StorageUtil.getFullUrl(user.avatarUrl, appUrl),
    };
  }

  async createUser(data: UserCreatePayload, avatarFile?: Express.Multer.File) {
    if (!data.name || !data.email) {
      throw new ConflictException("Nama dan email wajib diisi");
    }

    const existing = await this.repository.findByEmail(data.email);
    if (existing) {
      throw new ConflictException("Email sudah terdaftar pada akun lain");
    }

    let passwordHash = data.passwordHash;
    if (!passwordHash && data.password) {
      passwordHash = await argon2.hash(data.password);
    }

    if (!passwordHash) {
      throw new ConflictException("Kata sandi wajib diisi");
    }

    return StorageUtil.handleImageUpload({
      newFile: avatarFile,
      subFolder: "avatars",
      fileNamePrefix: data.name,
      operation: async (avatarUrl) => {
        const user = await this.repository.create({
          name: data.name,
          email: data.email,
          passwordHash: passwordHash!,
          phoneNumber: data.phoneNumber || undefined,
          isActive: data.isActive ?? true,
          roleIds: data.roleIds || [],
          avatarUrl,
        });

        const appUrl =
          this.configService.get<string>("APP_URL") || "http://localhost:4000";

        return {
          ...user,
          avatarUrl: StorageUtil.getFullUrl(user.avatarUrl, appUrl),
        };
      },
    });
  }

  async updateUser(
    id: string,
    data: UserUpdatePayload,
    avatarFile?: Express.Multer.File,
  ) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    if (data.email && data.email !== existing.email) {
      const emailCheck = await this.repository.findByEmail(data.email);
      if (emailCheck) {
        throw new ConflictException("Email sudah digunakan pengguna lain");
      }
    }

    let passwordHash = data.passwordHash;
    if (!passwordHash && data.password && data.password.trim() !== "") {
      passwordHash = await argon2.hash(data.password);
    }

    const userName = data.name || existing.name;

    return StorageUtil.handleImageUpload({
      newFile: avatarFile,
      oldRelativePath: existing.avatarUrl,
      subFolder: "avatars",
      fileNamePrefix: userName,
      operation: async (avatarUrl) => {
        const user = await this.repository.update(id, {
          name: data.name,
          email: data.email,
          phoneNumber: data.phoneNumber,
          isActive: data.isActive,
          roleIds: data.roleIds,
          emailVerifiedAt: data.emailVerifiedAt,
          ...(passwordHash && { passwordHash }),
          ...(avatarUrl !== undefined && { avatarUrl }),
        });

        const appUrl =
          this.configService.get<string>("APP_URL") || "http://localhost:4000";

        return {
          ...user,
          avatarUrl: StorageUtil.getFullUrl(user.avatarUrl, appUrl),
        };
      },
    });
  }

  async deleteUser(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Pengguna dengan ID ${id} tidak ditemukan`);
    }

    if (existing.avatarUrl) {
      StorageUtil.deleteFile(existing.avatarUrl);
    }

    await this.repository.delete(id);
    return { message: "Pengguna berhasil dihapus" };
  }

  async getUserProfile(id: string) {
    const user = await this.repository.findUserWithRolesAndPermissions(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const permissionsSet = new Set<string>();
    user.roles.forEach((role) => {
      role.permissions?.forEach((permission) => {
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
      this.configService.get<string>("APP_URL") || "http://localhost:4000";

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      isActive: user.isActive,
      avatarUrl: StorageUtil.getFullUrl(user.avatarUrl, appUrl),
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      roles,
      permissions: Array.from(permissionsSet),
    };
  }
}
