import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class CustomersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.CustomerFindManyArgs) {
    return this.prisma.customer.findMany(args);
  }

  async count(where: Prisma.CustomerWhereInput) {
    return this.prisma.customer.count({ where });
  }

  async findById(id: string, include?: Prisma.CustomerInclude) {
    return this.prisma.customer.findUnique({ where: { id }, include });
  }

  async create(
    data: Prisma.CustomerCreateInput,
    include?: Prisma.CustomerInclude,
  ) {
    return this.prisma.customer.create({
      data,
      include: include || {
        orders: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          include: {
            items: { include: { product: true } },
            invoice: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: Prisma.CustomerUpdateInput,
    include?: Prisma.CustomerInclude,
  ) {
    return this.prisma.customer.update({
      where: { id },
      data,
      include: include || {
        orders: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          include: {
            items: { include: { product: true } },
            invoice: true,
          },
        },
      },
    });
  }

  async softDelete(id: string) {
    return this.prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
