import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class StockMovementsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.StockMovementFindManyArgs) {
    return this.prisma.stockMovement.findMany(args);
  }

  async count(where: Prisma.StockMovementWhereInput) {
    return this.prisma.stockMovement.count({ where });
  }

  async findById(id: string, include?: Prisma.StockMovementInclude) {
    return this.prisma.stockMovement.findUnique({ where: { id }, include });
  }

  async create(
    data: Prisma.StockMovementCreateInput,
    include?: Prisma.StockMovementInclude,
  ) {
    return this.prisma.stockMovement.create({
      data,
      include: include || {
        rawMaterial: true,
        order: { include: { customer: true } },
      },
    });
  }

  async createMany(data: Prisma.StockMovementCreateManyInput[]) {
    return this.prisma.stockMovement.createMany({ data });
  }
}
