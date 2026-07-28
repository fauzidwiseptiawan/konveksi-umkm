import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { StockMovementsRepository } from "./stock-movements.repository";
import { CreateStockMovementInput } from "./dto/create-stock-movement.schema";
import { QueryStockMovementInput } from "./dto/query-stock-movement.schema";

@Injectable()
export class StockMovementsService {
  constructor(
    private readonly repository: StockMovementsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryStockMovementInput) {
    const { page, limit, sort, order, type, rawMaterialId, orderId, include } =
      query;
    const skip = (page - 1) * limit;
    const includeRelations = include !== false;

    const where: any = {
      ...(type ? { type } : {}),
      ...(rawMaterialId ? { rawMaterialId } : {}),
      ...(orderId ? { orderId } : {}),
    };

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sort]: order },
        skip,
        take: limit,
        ...(includeRelations
          ? {
              include: {
                rawMaterial: true,
                order: { include: { customer: true } },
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
    const movement = await this.repository.findById(id, {
      rawMaterial: true,
      order: { include: { customer: true } },
    });
    if (!movement) {
      throw new NotFoundException(
        `Pergerakan stok dengan ID ${id} tidak ditemukan`,
      );
    }
    return movement;
  }

  /**
   * Catat pergerakan stok manual (pembelian bahan IN, penyesuaian, waste manual)
   */
  async create(input: CreateStockMovementInput) {
    const material = await this.prisma.rawMaterial.findUnique({
      where: { id: input.rawMaterialId, deletedAt: null },
    });
    if (!material) {
      throw new BadRequestException(
        `Bahan baku dengan ID ${input.rawMaterialId} tidak ditemukan`,
      );
    }

    // Update stok rawMaterial
    const stockDelta = input.type === "IN" ? input.quantity : -input.quantity;
    const newStock = material.stock + stockDelta;

    if (newStock < 0) {
      throw new BadRequestException(
        `Stok tidak mencukupi. Stok saat ini: ${material.stock} ${material.unit}, dibutuhkan: ${input.quantity} ${material.unit}`,
      );
    }

    // Transaksi: update stok + catat movement
    await this.prisma.$transaction([
      this.prisma.rawMaterial.update({
        where: { id: input.rawMaterialId },
        data: { stock: newStock },
      }),
      this.prisma.stockMovement.create({
        data: {
          rawMaterial: { connect: { id: input.rawMaterialId } },
          type: input.type,
          quantity: input.quantity,
          notes: input.notes,
          movedAt: input.movedAt || new Date(),
        },
      }),
    ]);

    return this.repository
      .findAll({
        where: { rawMaterialId: input.rawMaterialId },
        orderBy: { movedAt: "desc" },
        take: 1,
        include: {
          rawMaterial: {
            select: {
              id: true,
              name: true,
              code: true,
              unit: true,
              stock: true,
            },
          },
        },
      })
      .then((r) => r[0]);
  }

  /**
   * Auto-deduct stok berdasarkan BOM × qty order items.
   * Dipanggil oleh OrdersService saat order status → IN_PRODUCTION.
   */
  async deductFromBOM(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                materials: {
                  include: { rawMaterial: true },
                },
              },
            },
          },
        },
      },
    });

    if (!order) return;

    // Hitung total kebutuhan bahan per rawMaterialId
    const materialNeeds = new Map<
      string,
      { quantity: number; unit: string; name: string }
    >();

    for (const item of order.items) {
      for (const bom of item.product.materials) {
        const needed = bom.quantity * item.quantity;
        const existing = materialNeeds.get(bom.rawMaterialId);
        if (existing) {
          existing.quantity += needed;
        } else {
          materialNeeds.set(bom.rawMaterialId, {
            quantity: needed,
            unit: bom.unit,
            name: bom.rawMaterial.name,
          });
        }
      }
    }

    if (materialNeeds.size === 0) return;

    // Validasi stok cukup sebelum deduct
    const materialIds = Array.from(materialNeeds.keys());
    const materials = await this.prisma.rawMaterial.findMany({
      where: { id: { in: materialIds } },
    });

    const insufficientMaterials: string[] = [];
    for (const mat of materials) {
      const needed = materialNeeds.get(mat.id)!;
      if (mat.stock < needed.quantity) {
        insufficientMaterials.push(
          `${mat.name}: tersedia ${mat.stock} ${mat.unit}, dibutuhkan ${needed.quantity} ${needed.unit}`,
        );
      }
    }

    if (insufficientMaterials.length > 0) {
      throw new BadRequestException(
        `Stok bahan baku tidak mencukupi untuk memulai produksi:\n${insufficientMaterials.join("\n")}`,
      );
    }

    // Deduct stok dalam satu transaksi
    const updates = materials.map((mat) => {
      const needed = materialNeeds.get(mat.id)!;
      return this.prisma.rawMaterial.update({
        where: { id: mat.id },
        data: { stock: { decrement: needed.quantity } },
      });
    });

    const movements = Array.from(materialNeeds.entries()).map(
      ([rawMaterialId, need]) =>
        ({
          rawMaterialId,
          orderId,
          type: "OUT" as const,
          quantity: need.quantity,
          notes: `Auto-deduct dari order ${order.orderNumber} masuk produksi`,
          movedAt: new Date(),
          createdAt: new Date(),
        }) as any,
    );

    await this.prisma.$transaction([
      ...updates,
      this.prisma.stockMovement.createMany({ data: movements }),
    ]);
  }
}
