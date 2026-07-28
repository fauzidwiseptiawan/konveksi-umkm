import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class ProductionLogsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.ProductionLogFindManyArgs) {
    return this.prisma.productionLog.findMany(args);
  }

  async count(where: Prisma.ProductionLogWhereInput) {
    return this.prisma.productionLog.count({ where });
  }

  async findById(id: string, include?: Prisma.ProductionLogInclude) {
    return this.prisma.productionLog.findUnique({ where: { id }, include });
  }

  async findByOrderId(orderId: string, include?: Prisma.ProductionLogInclude) {
    return this.prisma.productionLog.findMany({
      where: { orderId },
      include,
      orderBy: { stage: "asc" },
    });
  }

  async createMany(data: Prisma.ProductionLogCreateManyInput[]) {
    return this.prisma.productionLog.createMany({ data });
  }

  async update(
    id: string,
    data: Prisma.ProductionLogUpdateInput,
    include?: Prisma.ProductionLogInclude,
  ) {
    return this.prisma.productionLog.update({ where: { id }, data, include });
  }
}
