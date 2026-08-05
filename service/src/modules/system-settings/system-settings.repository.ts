import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { SystemSetting } from "@prisma/client";

@Injectable()
export class SystemSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(): Promise<SystemSetting> {
    const setting = await this.prisma.systemSetting.findFirst();
    if (setting) return setting;

    // Default fallback creation
    return this.prisma.systemSetting.create({
      data: {
        companyName: "Konveksi UMKM Professional",
        phone: "081234567890",
        email: "info@konveksi.id",
        address: "Jl. Industri Konveksi No. 88, Bandung",
        bankName: "BCA",
        bankAccountNo: "1234567890",
        bankAccountName: "CV Konveksi Nusantara",
        invoiceNotes: "Terima kasih atas pesanan Anda. Pembayaran DP minimal 50% sebelum proses produksi.",
      },
    });
  }

  async updateSettings(
    id: string,
    data: Partial<SystemSetting>,
  ): Promise<SystemSetting> {
    return this.prisma.systemSetting.update({
      where: { id },
      data,
    });
  }
}
