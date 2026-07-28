import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.OrderFindManyArgs) {
    return this.prisma.order.findMany(args);
  }

  async count(where: Prisma.OrderWhereInput) {
    return this.prisma.order.count({ where });
  }

  async findById(id: string, include?: Prisma.OrderInclude) {
    return this.prisma.order.findUnique({ where: { id }, include });
  }

  async findByOrderNumber(orderNumber: string) {
    return this.prisma.order.findUnique({ where: { orderNumber } });
  }

  async countThisYear(): Promise<number> {
    const startOfYear = new Date(new Date().getFullYear(), 0, 1);
    startOfYear.setHours(0, 0, 0, 0);

    return this.prisma.order.count({
      where: { createdAt: { gte: startOfYear } },
    });
  }

  async create(data: Prisma.OrderCreateInput, include?: Prisma.OrderInclude) {
    return this.prisma.order.create({
      data,
      include: include || {
        customer: true,
        items: { include: { product: true } },
        invoice: { include: { payments: true } },
        design: { include: { revisions: true } },
        productionLogs: true,
        stockMovements: true,
      },
    });
  }

  async update(
    id: string,
    data: Prisma.OrderUpdateInput,
    include?: Prisma.OrderInclude,
  ) {
    return this.prisma.order.update({
      where: { id },
      data,
      include: include || {
        customer: true,
        items: { include: { product: true } },
        invoice: { include: { payments: true } },
        design: { include: { revisions: true } },
        productionLogs: true,
        stockMovements: true,
      },
    });
  }

  async softDelete(id: string) {
    return this.prisma.order.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
