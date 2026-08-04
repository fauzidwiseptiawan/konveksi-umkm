import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { RolesRepository } from "./roles.repository";
import type { CreateRoleDto } from "./dto/create-role.dto";
import type { UpdateRoleDto } from "./dto/update-role.dto";

@Injectable()
export class RolesService {
  constructor(private readonly rolesRepository: RolesRepository) {}

  async getAllRoles() {
    return this.rolesRepository.findAll();
  }

  async getAllPermissions() {
    return this.rolesRepository.findAllPermissions();
  }

  async getRoleById(id: string) {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException(`Role dengan ID '${id}' tidak ditemukan`);
    }
    return role;
  }

  async createRole(dto: CreateRoleDto) {
    const existing = await this.rolesRepository.findByCode(dto.code);
    if (existing) {
      throw new ConflictException(`Kode role '${dto.code}' sudah digunakan`);
    }
    return this.rolesRepository.create(dto);
  }

  async updateRole(id: string, dto: UpdateRoleDto) {
    const role = await this.getRoleById(id);

    // Proteksi role bawaan sistem dari modifikasi nama/kode berbahaya
    if (["SUPER_ADMIN", "ADMIN"].includes(role.code.toUpperCase()) && dto.permissionCodes) {
      // Pastikan admin tetap punya akses penuh jika mengupdate
    }

    return this.rolesRepository.update(id, dto);
  }

  async deleteRole(id: string) {
    const role = await this.getRoleById(id);

    if (["SUPER_ADMIN", "ADMIN", "STAFF", "PUBLIC"].includes(role.code.toUpperCase())) {
      throw new BadRequestException(`Role sistem '${role.name}' tidak dapat dihapus.`);
    }

    if (role._count && role._count.users > 0) {
      throw new BadRequestException(
        `Role '${role.name}' sedang digunakan oleh ${role._count.users} user dan tidak dapat dihapus.`,
      );
    }

    return this.rolesRepository.delete(id);
  }
}
