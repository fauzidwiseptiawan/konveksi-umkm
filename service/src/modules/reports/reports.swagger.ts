import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from "@nestjs/swagger";

export function ApiGetExecutiveDashboard() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Dashboard Eksekutif (5 KPI Inti: FPY, Reject Rate, Stok Kritis, Omzet vs Margin, Piutang Overdue)" }),
    ApiQuery({ name: "startDate", required: false, type: String, description: "Format YYYY-MM-DD" }),
    ApiQuery({ name: "endDate", required: false, type: String, description: "Format YYYY-MM-DD" }),
    ApiResponse({ status: 200, description: "Ringkasan KPI eksekutif berhasil diambil" }),
  );
}

export function ApiGetProductionReport() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Laporan Produksi & Kualitas (First Pass Yield %, Cycle Time, Breakdown Tahapan Produksi)" }),
    ApiQuery({ name: "startDate", required: false, type: String }),
    ApiQuery({ name: "endDate", required: false, type: String }),
    ApiResponse({ status: 200, description: "Laporan produksi berhasil diambil" }),
  );
}

export function ApiGetInventoryReport() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Laporan Material & Stok (Stok Kritis, Waste Rate, Penggunaan Bahan Baku)" }),
    ApiQuery({ name: "startDate", required: false, type: String }),
    ApiQuery({ name: "endDate", required: false, type: String }),
    ApiResponse({ status: 200, description: "Laporan inventori berhasil diambil" }),
  );
}

export function ApiGetSalesReport() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Laporan Penjualan & Customer (Produk Terlaris, Repeat Customer Rate %, Value per Customer)" }),
    ApiQuery({ name: "startDate", required: false, type: String }),
    ApiQuery({ name: "endDate", required: false, type: String }),
    ApiQuery({ name: "limit", required: false, type: Number, description: "Limit top ranking (default 10)" }),
    ApiResponse({ status: 200, description: "Laporan penjualan berhasil diambil" }),
  );
}

export function ApiGetFinancialReport() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Laporan Keuangan & Aging Piutang / AR (Buckets 0-30, 31-60, >60 Hari)" }),
    ApiQuery({ name: "startDate", required: false, type: String }),
    ApiQuery({ name: "endDate", required: false, type: String }),
    ApiResponse({ status: 200, description: "Laporan keuangan berhasil diambil" }),
  );
}

export function ApiGetAlerts() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar Alert Otomatis (Stok Kritis & Piutang Overdue)" }),
    ApiResponse({ status: 200, description: "Daftar alert berhasil diambil" }),
  );
}

export function ApiUpdateAlertRule() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Perbarui Konfigurasi Ambang Batas Alert Rule" }),
    ApiParam({ name: "type", enum: ["CRITICAL_STOCK", "HIGH_REJECT_RATE", "OVERDUE_INVOICE"] }),
    ApiResponse({ status: 200, description: "Aturan alert berhasil diperbarui" }),
  );
}
