import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiParam,
} from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllDesigns() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua desain order" }),
    ApiQueryPagination({
      sortFields: ["createdAt", "updatedAt", "status"],
      extraQueries: [
        {
          name: "status",
          required: false,
          enum: ["DRAFT", "SENT", "REVISION_REQUESTED", "APPROVED"],
          description: "Filter status desain",
        },
        {
          name: "orderId",
          required: false,
          type: String,
          description: "Filter berdasarkan ID order (UUID)",
        },
      ],
    }),
    ApiResponse({ status: 200, description: "Daftar desain berhasil diambil" }),
  );
}

export function ApiFindDesignById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail desain beserta riwayat revisi & job status" }),
    ApiResponse({ status: 200, description: "Detail desain ditemukan" }),
    ApiResponse({ status: 404, description: "Desain tidak ditemukan" }),
  );
}

export function ApiGetDesignByPublicToken() {
  return applyDecorators(
    ApiOperation({
      summary: "Detail desain via public token (akses customer, tidak perlu login)",
    }),
    ApiParam({
      name: "token",
      description: "Public token desain (64 karakter hex)",
    }),
    ApiResponse({ status: 200, description: "Detail desain ditemukan" }),
    ApiResponse({ status: 404, description: "Link tidak valid" }),
  );
}

export function ApiCreateDesign() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Buat record desain baru untuk order" }),
    ApiResponse({ status: 201, description: "Desain berhasil dibuat" }),
    ApiResponse({ status: 400, description: "Order tidak ditemukan" }),
    ApiResponse({ status: 409, description: "Order sudah memiliki desain" }),
  );
}

export function ApiUploadDesignRevision() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Upload file desain baru (revisi). Auto-increment versi. Format: gambar atau PDF.",
    }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        properties: {
          file: {
            type: "string",
            format: "binary",
            description: "File desain (gambar/PDF, max 10MB)",
          },
          notes: {
            type: "string",
            description: "Catatan untuk revisi ini (opsional)",
          },
        },
        required: ["file"],
      },
    }),
    ApiResponse({ status: 200, description: "File desain berhasil diunggah" }),
    ApiResponse({ status: 404, description: "Desain tidak ditemukan" }),
    ApiResponse({ status: 409, description: "Desain sudah disetujui" }),
  );
}

export function ApiUploadVectorDesign() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Upload smart vector design (AI/EPS/SVG/PDF) dengan pengolahan async di latar belakang",
    }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        properties: {
          file: {
            type: "string",
            format: "binary",
            description: "File vektor (.ai, .eps, .svg, .pdf, max 20MB)",
          },
          notes: {
            type: "string",
            description: "Catatan revisi vektor (opsional)",
          },
        },
        required: ["file"],
      },
    }),
    ApiResponse({ status: 202, description: "File vektor diterima dan job processing dibuat" }),
    ApiResponse({ status: 404, description: "Desain tidak ditemukan" }),
  );
}

export function ApiGetDesignJobStatus() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Cek status pekerjaan pengolahan vektor async (polling UI)" }),
    ApiParam({ name: "jobId", description: "ID Job Pengolahan Vektor (UUID)" }),
    ApiResponse({ status: 200, description: "Status job ditemukan" }),
    ApiResponse({ status: 404, description: "Job tidak ditemukan" }),
  );
}

export function ApiCreateMockupTemplate() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Buat template mockup area cetak 2D / 3D per produk" }),
    ApiResponse({ status: 201, description: "Template mockup berhasil dibuat" }),
    ApiResponse({ status: 400, description: "Payload tidak valid" }),
  );
}

export function ApiGetMockupTemplatesByProduct() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Ambil daftar template mockup area cetak berdasarkan ID Produk" }),
    ApiParam({ name: "productId", description: "ID Produk (UUID)" }),
    ApiResponse({ status: 200, description: "Daftar template mockup berhasil diambil" }),
  );
}

export function ApiSaveDesignPlacement() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Simpan koordinat snapshot placement desain yang di-approve di canvas mockup" }),
    ApiParam({ name: "revisionId", description: "ID Revisi Desain (UUID)" }),
    ApiResponse({ status: 201, description: "Snapshot placement berhasil disimpan" }),
    ApiResponse({ status: 404, description: "Revisi desain tidak ditemukan" }),
  );
}

export function ApiChangeDesignStatus() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update status desain (oleh staf)" }),
    ApiResponse({ status: 200, description: "Status desain berhasil diubah" }),
    ApiResponse({ status: 404, description: "Desain tidak ditemukan" }),
  );
}

export function ApiApproveDesignPublic() {
  return applyDecorators(
    ApiOperation({
      summary: "Customer setujui desain via link publik (tidak perlu login)",
    }),
    ApiResponse({ status: 200, description: "Desain berhasil disetujui" }),
    ApiResponse({ status: 404, description: "Link tidak valid" }),
    ApiResponse({ status: 409, description: "Desain sudah disetujui" }),
  );
}

export function ApiRequestRevisionPublic() {
  return applyDecorators(
    ApiOperation({
      summary: "Customer minta revisi desain via link publik (tidak perlu login)",
    }),
    ApiResponse({ status: 200, description: "Permintaan revisi berhasil dikirim" }),
    ApiResponse({ status: 404, description: "Link tidak valid" }),
    ApiResponse({ status: 409, description: "Desain sudah disetujui" }),
  );
}

export function ApiDeleteDesign() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Hapus desain order" }),
    ApiResponse({ status: 200, description: "Desain berhasil dihapus" }),
    ApiResponse({ status: 404, description: "Desain tidak ditemukan" }),
  );
}
