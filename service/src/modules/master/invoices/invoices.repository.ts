import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class InvoicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.InvoiceFindManyArgs) {
    return this.prisma.invoice.findMany(args);
  }

  async count(where: Prisma.InvoiceWhereInput) {
    return this.prisma.invoice.count({ where });
  }

  async findById(id: string, include?: Prisma.InvoiceInclude) {
    return this.prisma.invoice.findUnique({ where: { id }, include });
  }

  async findByOrderId(orderId: string) {
    return this.prisma.invoice.findUnique({ where: { orderId } });
  }

  async countThisMonth(): Promise<number> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return this.prisma.invoice.count({
      where: { createdAt: { gte: startOfMonth } },
    });
  }

  async create(data: Prisma.InvoiceCreateInput) {
    return this.prisma.invoice.create({
      data,
      include: {
        order: {
          include: {
            customer: true,
            items: { include: { product: true } },
          },
        },
      },
    });
  }

  async update(id: string, data: Prisma.InvoiceUpdateInput) {
    return this.prisma.invoice.update({
      where: { id },
      data,
      include: {
        order: {
          include: {
            customer: true,
            items: { include: { product: true } },
          },
        },
      },
    });
  }
}
