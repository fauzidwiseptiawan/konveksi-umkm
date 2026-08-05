import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from "@nestjs/swagger";
import { RoleItemDto, PermissionItemDto } from "./dto/role-response.dto";

export function ApiGetAllRoles() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Mengambil semua data Role",
      description:
        "Mengembalikan seluruh daftar role dalam sistem beserta daftar permission dan jumlah user yang menggunakan role tersebut.",
    }),
    ApiResponse({
      status: 200,
      description: "Daftar role berhasil diambil",
      type: [RoleItemDto],
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid atau kadaluwarsa",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki permission 'role.view'",
    }),
  );
}

export function ApiGetAllPermissions() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Mengambil daftar master Hak Akses (Permissions)",
      description:
        "Mengembalikan seluruh daftar permission aktif yang dapat dialokasikan ke suatu role, dikelompokkan berdasarkan modul.",
    }),
    ApiResponse({
      status: 200,
      description: "Daftar permission berhasil diambil",
      type: [PermissionItemDto],
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid atau kadaluwarsa",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki permission 'role.view'",
    }),
  );
}

export function ApiGetRoleById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Mengambil detail Role berdasarkan ID",
      description:
        "Mengembalikan detail suatu role lengkap dengan daftar permission dan statistik jumlah user terkait.",
    }),
    ApiParam({
      name: "id",
      description: "ID role (UUID/CUID)",
      example: "clx1234567890abcdef",
    }),
    ApiResponse({
      status: 200,
      description: "Detail role ditemukan",
      type: RoleItemDto,
    }),
    ApiResponse({
      status: 404,
      description: "Role dengan ID yang diminta tidak ditemukan",
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki akses",
    }),
  );
}

export function ApiCreateRole() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Membuat Role baru",
      description:
        "Membuat role kustom baru beserta daftar kode permission yang ditugaskan.",
    }),
    ApiResponse({
      status: 201,
      description: "Role berhasil dibuat",
      type: RoleItemDto,
    }),
    ApiResponse({
      status: 400,
      description: "Bad Request - Data yang dikirimkan tidak valid",
    }),
    ApiResponse({
      status: 409,
      description: "Conflict - Kode role sudah digunakan",
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki permission 'role.create'",
    }),
  );
}

export function ApiUpdateRole() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Perbarui data Role",
      description:
        "Memperbarui nama, deskripsi, atau daftar kode permission yang dikaitkan pada role tertentu.",
    }),
    ApiParam({
      name: "id",
      description: "ID role yang ingin diperbarui",
      example: "clx1234567890abcdef",
    }),
    ApiResponse({
      status: 200,
      description: "Role berhasil diperbarui",
      type: RoleItemDto,
    }),
    ApiResponse({
      status: 404,
      description: "Role tidak ditemukan",
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki permission 'role.update'",
    }),
  );
}

export function ApiDeleteRole() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Menghapus Role",
      description:
        "Menghapus role kustom dari sistem. Role sistem bawaan (SUPER_ADMIN, ADMIN, STAFF, PUBLIC) dan role yang masih memiliki user aktif tidak dapat dihapus.",
    }),
    ApiParam({
      name: "id",
      description: "ID role yang ingin dihapus",
      example: "clx1234567890abcdef",
    }),
    ApiResponse({
      status: 204,
      description: "Role berhasil dihapus",
    }),
    ApiResponse({
      status: 400,
      description:
        "Bad Request - Role sistem bawaan atau role yang masih terikat dengan user tidak dapat dihapus",
    }),
    ApiResponse({
      status: 404,
      description: "Role tidak ditemukan",
    }),
    ApiResponse({
      status: 401,
      description: "Unauthorized - Token JWT tidak valid",
    }),
    ApiResponse({
      status: 403,
      description: "Forbidden - Pengguna tidak memiliki permission 'role.delete'",
    }),
  );
}
