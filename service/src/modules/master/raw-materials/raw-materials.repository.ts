import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class RawMaterialsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.RawMaterialFindManyArgs) {
    return this.prisma.rawMaterial.findMany(args);
  }

  async count(where: Prisma.RawMaterialWhereInput) {
    return this.prisma.rawMaterial.count({ where });
  }

  async findById(id: string, include?: Prisma.RawMaterialInclude) {
    return this.prisma.rawMaterial.findUnique({ where: { id }, include });
  }

  async findByCode(code: string) {
    return this.prisma.rawMaterial.findUnique({ where: { code } });
  }

  async create(
    data: Prisma.RawMaterialCreateInput,
    include?: Prisma.RawMaterialInclude,
  ) {
    return this.prisma.rawMaterial.create({
      data,
      include: include || {
        productMaterials: { include: { product: true } },
        stockMovements: { take: 10, orderBy: { movedAt: "desc" } },
      },
    });
  }

  async update(
    id: string,
    data: Prisma.RawMaterialUpdateInput,
    include?: Prisma.RawMaterialInclude,
  ) {
    return this.prisma.rawMaterial.update({
      where: { id },
      data,
      include: include || {
        productMaterials: { include: { product: true } },
        stockMovements: { take: 10, orderBy: { movedAt: "desc" } },
      },
    });
  }

  async incrementStock(id: string, delta: number) {
    return this.prisma.rawMaterial.update({
      where: { id },
      data: { stock: { increment: delta } },
    });
  }

  async softDelete(id: string) {
    return this.prisma.rawMaterial.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
