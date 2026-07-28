import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class PaymentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.PaymentFindManyArgs) {
    return this.prisma.payment.findMany(args);
  }

  async count(where: Prisma.PaymentWhereInput) {
    return this.prisma.payment.count({ where });
  }

  async findById(id: string, include?: Prisma.PaymentInclude) {
    return this.prisma.payment.findUnique({ where: { id }, include });
  }

  async sumByInvoice(invoiceId: string): Promise<number> {
    const result = await this.prisma.payment.aggregate({
      where: { invoiceId },
      _sum: { amount: true },
    });
    return Number(result._sum.amount || 0);
  }

  async create(
    data: Prisma.PaymentCreateInput,
    include?: Prisma.PaymentInclude,
  ) {
    return this.prisma.payment.create({ data, include });
  }

  async delete(id: string) {
    return this.prisma.payment.delete({ where: { id } });
  }
}
