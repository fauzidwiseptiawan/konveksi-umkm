import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { OrdersRepository } from "./orders.repository";
import { StockMovementsService } from "../stock-movements/stock-movements.service";
import { ProductionLogsService } from "../production-logs/production-logs.service";
import { CreateOrderInput } from "./dto/create-order.schema";
import { UpdateOrderInput } from "./dto/update-order.schema";
import { QueryOrderInput } from "./dto/query-order.schema";
import { ChangeOrderStatusInput } from "./dto/change-order-status.schema";
import { OrderStatus } from "@prisma/client";

// Validasi alur status yang diperbolehkan — sesuai PRD
const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["DESIGN", "CANCELLED"],
  DESIGN: ["IN_PRODUCTION", "CANCELLED"],
  IN_PRODUCTION: ["QC", "CANCELLED"],
  QC: ["READY", "CANCELLED"],
  READY: ["DELIVERED", "CANCELLED"],
  DELIVERED: [], // Final state
  CANCELLED: [], // Final state
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly repository: OrdersRepository,
    private readonly prisma: PrismaService,
    private readonly stockMovementsService: StockMovementsService,
    private readonly productionLogsService: ProductionLogsService,
  ) {}

  private async generateOrderNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    // Format SBL-YYYY-NNNN (nomor urut global per tahun)
    const countThisYear = await this.repository.countThisYear();
    const seq = String(countThisYear + 1).padStart(4, "0");
    return `SBL-${year}-${seq}`;
  }

  async findAll(query: QueryOrderInput) {
    const {
      page,
      limit,
      sort,
      order,
      search,
      status,
      customerId,
      startDate,
      endDate,
      include,
    } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";
    const includeRelations = include !== false;

    const where: any = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(customerId ? { customerId } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: "insensitive" } },
              {
                customer: {
                  name: { contains: search, mode: "insensitive" },
                },
              },
            ],
          }
        : {}),
    };

    if (startDate || endDate) {
      where.orderedAt = {
        ...(startDate ? { gte: new Date(startDate) } : {}),
        ...(endDate
          ? {
              lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
            }
          : {}),
      };
    }

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: limit,
        ...(includeRelations
          ? {
              include: {
                customer: true,
                items: { include: { product: true } },
                invoice: { include: { payments: true } },
                design: { include: { revisions: true } },
                productionLogs: true,
                stockMovements: true,
              },
            }
          : {}),
      }),
      this.repository.count(where),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const order = await this.repository.findById(id, {
      customer: true,
      items: { include: { product: true } },
      invoice: { include: { payments: true } },
      design: { include: { revisions: true } },
      productionLogs: true,
      stockMovements: true,
    });

    if (!order || order.deletedAt) {
      throw new NotFoundException(`Order dengan ID ${id} tidak ditemukan`);
    }

    return order;
  }

  async create(data: CreateOrderInput) {
    // Validasi customer ada
    const customer = await this.prisma.customer.findUnique({
      where: { id: data.customerId, deletedAt: null },
    });
    if (!customer) {
      throw new BadRequestException(
        `Customer dengan ID ${data.customerId} tidak ditemukan`,
      );
    }

    // Ambil harga produk dan hitung subtotal
    const productIds = data.items.map((i) => i.productId);
    const uniqueProductIds = Array.from(new Set(productIds));
    const products = await this.prisma.product.findMany({
      where: { id: { in: uniqueProductIds }, deletedAt: null },
    });

    if (products.length !== uniqueProductIds.length) {
      const foundIds = products.map((p) => p.id);
      const notFound = uniqueProductIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(
        `Produk dengan ID [${notFound.join(", ")}] tidak ditemukan`,
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    // Hitung total dan item data
    let totalAmount = 0;
    const itemsData = data.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const unitPrice =
        item.unitPrice !== undefined ? item.unitPrice : Number(product.price);
      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      return {
        productId: item.productId,
        size: item.size as any,
        quantity: item.quantity,
        unitPrice,
        subtotal,
        notes: item.notes,
      };
    });

    const orderNumber = await this.generateOrderNumber();

    return this.repository.create({
      orderNumber,
      customer: { connect: { id: data.customerId } },
      notes: data.notes,
      orderedAt: data.orderedAt,
      deadline: data.deadline,
      sablonTechnique: data.sablonTechnique,
      colorCount: data.colorCount,
      estimatedProductionTime: data.estimatedProductionTime,
      materialStandard: data.materialStandard,
      dpPercentage: data.dpPercentage,
      totalAmount,
      items: { create: itemsData },
    });
  }

  async update(id: string, data: UpdateOrderInput) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Order dengan ID ${id} tidak ditemukan`);
    }

    if (existing.status !== "PENDING") {
      throw new ConflictException(
        `Order yang sudah berstatus '${existing.status}' tidak bisa diedit. Hanya order PENDING yang bisa diedit.`,
      );
    }

    if (data.customerId && data.customerId !== existing.customerId) {
      const customer = await this.prisma.customer.findUnique({
        where: { id: data.customerId, deletedAt: null },
      });
      if (!customer) {
        throw new BadRequestException(
          `Customer dengan ID ${data.customerId} tidak ditemukan`,
        );
      }
    }

    return this.repository.update(id, {
      ...(data.customerId
        ? { customer: { connect: { id: data.customerId } } }
        : {}),
      notes: data.notes,
    });
  }

  async changeStatus(id: string, input: ChangeOrderStatusInput) {
    const order = await this.repository.findById(id, { invoice: true });
    if (!order || order.deletedAt) {
      throw new NotFoundException(`Order dengan ID ${id} tidak ditemukan`);
    }

    const allowedNext = STATUS_TRANSITIONS[order.status];
    if (!allowedNext.includes(input.status as OrderStatus)) {
      throw new ConflictException(
        `Transisi status '${order.status}' → '${input.status}' tidak diperbolehkan. Status yang bisa dipilih: [${allowedNext.join(", ")}]`,
      );
    }

    const updateData: any = {
      status: input.status,
      ...(input.status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
    };

    // Auto-buat invoice saat order dikonfirmasi (jika belum ada)
    if (input.status === "CONFIRMED" && !(order as any).invoice) {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const countThisMonth = await this.prisma.invoice.count({
        where: {
          createdAt: {
            gte: new Date(`${year}-${month}-01`),
          },
        },
      });
      const seq = String(countThisMonth + 1).padStart(4, "0");
      const invoiceNumber = `INV-${year}${month}-${seq}`;

      updateData.invoice = {
        create: {
          invoiceNumber,
          issuedAt: new Date(),
        },
      };
    }

    // Saat masuk IN_PRODUCTION: deduct stok BOM & init production stages
    if (input.status === "IN_PRODUCTION") {
      // Validasi & deduct stok (throws BadRequestException jika tidak cukup)
      await this.stockMovementsService.deductFromBOM(id);
      // Init semua tahap produksi (idempotent)
      await this.productionLogsService.initStages(id);
    }

    return this.repository.update(id, updateData);
  }

  async delete(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Order dengan ID ${id} tidak ditemukan`);
    }

    if (!["CANCELLED", "DELIVERED"].includes(existing.status)) {
      throw new ConflictException(
        `Order hanya bisa dihapus jika berstatus CANCELLED atau DELIVERED. Status saat ini: ${existing.status}`,
      );
    }

    await this.repository.softDelete(id);
    return { message: "Order berhasil dihapus" };
  }
}
