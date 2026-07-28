import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { AlertType } from "@prisma/client";

@Injectable()
export class ReportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Mengambil data Order beserta OrderItem & Customer dalam rentang tanggal
   */
  async getOrders(startDate?: Date, endDate?: Date, customerId?: string, productId?: string) {
    const where: any = {
      deletedAt: null,
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
      ...(customerId ? { customerId } : {}),
      ...(productId ? { items: { some: { productId } } } : {}),
    };

    return this.prisma.order.findMany({
      where,
      include: {
        customer: true,
        items: {
          include: {
            product: {
              include: {
                materials: {
                  include: {
                    rawMaterial: true,
                  },
                },
              },
            },
          },
        },
        invoice: {
          include: {
            payments: true,
          },
        },
        productionLogs: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Mengambil log produksi QC & Checklist
   */
  async getProductionLogs(startDate?: Date, endDate?: Date) {
    const where: any = {
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    return this.prisma.productionLog.findMany({
      where,
      include: {
        order: {
          include: {
            customer: true,
            items: { include: { product: true } },
          },
        },
        staff: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  /**
   * Mengambil data bahan baku & level stok saat ini
   */
  async getRawMaterials() {
    return this.prisma.rawMaterial.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Mengambil data pergerakan stok (Waste, In, Out)
   */
  async getStockMovements(startDate?: Date, endDate?: Date) {
    const where: any = {
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    return this.prisma.stockMovement.findMany({
      where,
      include: {
        rawMaterial: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Mengambil data Faktur (Invoice) & Pembayaran (Payment) untuk AR Aging & DSO
   */
  async getInvoicesWithPayments(startDate?: Date, endDate?: Date) {
    const where: any = {
      ...(startDate || endDate
        ? {
            issuedAt: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    return this.prisma.invoice.findMany({
      where,
      include: {
        order: {
          include: {
            customer: true,
          },
        },
        payments: true,
      },
      orderBy: { issuedAt: "desc" },
    });
  }

  /**
   * Mengambil semua aturan alert threshold
   */
  async getAlertRules() {
    return this.prisma.alertRule.findMany({
      orderBy: { type: "asc" },
    });
  }

  /**
   * Menyiapkan atau memperbarui aturan alert
   */
  async upsertAlertRule(type: AlertType, threshold: number, targetRole = "OWNER", isEnabled = true) {
    return this.prisma.alertRule.upsert({
      where: { type },
      create: { type, threshold, targetRole, isEnabled },
      update: { threshold, targetRole, isEnabled },
    });
  }
}
