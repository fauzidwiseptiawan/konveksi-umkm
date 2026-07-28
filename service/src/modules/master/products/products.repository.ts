import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class ProductsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.ProductFindManyArgs) {
    return this.prisma.product.findMany(args);
  }

  async count(where: Prisma.ProductWhereInput) {
    return this.prisma.product.count({ where });
  }

  async findById(id: string, include?: Prisma.ProductInclude) {
    return this.prisma.product.findUnique({ where: { id }, include });
  }

  async findBySku(sku: string) {
    return this.prisma.product.findUnique({ where: { sku } });
  }

  async create(
    data: Prisma.ProductCreateInput,
    include?: Prisma.ProductInclude,
  ) {
    return this.prisma.product.create({
      data,
      include: include || {
        materials: {
          include: { rawMaterial: true },
        },
      },
    });
  }

  async update(
    id: string,
    data: Prisma.ProductUpdateInput,
    include?: Prisma.ProductInclude,
  ) {
    return this.prisma.product.update({
      where: { id },
      data,
      include: include || {
        materials: {
          include: { rawMaterial: true },
        },
      },
    });
  }

  async softDelete(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // BOM management
  async upsertMaterials(
    productId: string,
    materials: {
      rawMaterialId: string;
      quantity: number;
      unit: string;
      notes?: string;
    }[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      // Hapus semua material lama
      await tx.productMaterial.deleteMany({ where: { productId } });

      // Insert material baru
      return tx.productMaterial.createMany({
        data: materials.map((m) => ({
          productId,
          rawMaterialId: m.rawMaterialId,
          quantity: m.quantity,
          unit: m.unit,
          notes: m.notes,
        })),
      });
    });
  }

  async getMaterials(productId: string) {
    return this.prisma.productMaterial.findMany({
      where: { productId },
      include: {
        rawMaterial: {
          select: { id: true, name: true, code: true, unit: true, stock: true },
        },
      },
    });
  }
}
