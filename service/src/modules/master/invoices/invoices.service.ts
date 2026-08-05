import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { InvoicesRepository } from "./invoices.repository";
import { CreateInvoiceInput } from "./dto/create-invoice.schema";
import { QueryInvoiceInput } from "./dto/query-invoice.schema";
import { MarkInvoicePaidInput } from "./dto/mark-paid.schema";

@Injectable()
export class InvoicesService {
  constructor(
    private readonly repository: InvoicesRepository,
    private readonly prisma: PrismaService,
  ) {}

  private async generateInvoiceNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const countThisMonth = await this.repository.countThisMonth();
    const seq = String(countThisMonth + 1).padStart(4, "0");
    return `INV-${year}${month}-${seq}`;
  }

  async findAll(query: QueryInvoiceInput) {
    const { page, limit, sort, order, search, status, include } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";
    const includeRelations = include !== false;

    const where: any = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { invoiceNumber: { contains: search, mode: "insensitive" } },
              {
                order: {
                  orderNumber: { contains: search, mode: "insensitive" },
                },
              },
              {
                order: {
                  customer: {
                    name: { contains: search, mode: "insensitive" },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: limit,
        ...(includeRelations
          ? {
              include: {
                order: {
                  include: {
                    customer: true,
                    items: { include: { product: true } },
                    design: {
                      include: {
                        revisions: {
                          orderBy: { versionNumber: "desc" as const },
                          take: 1,
                        },
                      },
                    },
                  },
                },
                payments: true,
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
    const invoice = await this.repository.findById(id, {
      order: {
        include: {
          customer: true,
          items: { include: { product: true } },
          design: {
            include: {
              revisions: {
                orderBy: { versionNumber: "desc" as const },
                take: 1,
              },
            },
          },
        },
      },
      payments: true,
    });

    if (!invoice) {
      throw new NotFoundException(`Faktur dengan ID ${id} tidak ditemukan`);
    }

    return invoice;
  }

  async create(data: CreateInvoiceInput) {
    const order = await this.prisma.order.findUnique({
      where: { id: data.orderId, deletedAt: null },
      include: { invoice: true },
    });

    if (!order) {
      throw new BadRequestException(
        `Order dengan ID ${data.orderId} tidak ditemukan`,
      );
    }

    if (order.invoice) {
      throw new ConflictException(
        `Order '${order.orderNumber}' sudah memiliki faktur (${order.invoice.invoiceNumber})`,
      );
    }

    const invoiceNumber = await this.generateInvoiceNumber();

    return this.repository.create({
      invoiceNumber,
      order: { connect: { id: data.orderId } },
      dueAt: data.dueAt,
      notes: data.notes,
    });
  }

  async markAsPaid(id: string, input: MarkInvoicePaidInput) {
    const invoice = await this.repository.findById(id);
    if (!invoice) {
      throw new NotFoundException(`Faktur dengan ID ${id} tidak ditemukan`);
    }

    if (invoice.status === "PAID") {
      throw new ConflictException(`Faktur sudah berstatus PAID (Lunas)`);
    }

    if (invoice.status === "CANCELLED") {
      throw new ConflictException(
        `Faktur yang sudah dibatalkan tidak bisa ditandai Lunas`,
      );
    }

    return this.repository.update(id, {
      status: "PAID",
      paymentMethod: input.paymentMethod,
      paidAt: input.paidAt || new Date(),
      notes: input.notes
        ? `${invoice.notes ? invoice.notes + "\n" : ""}${input.notes}`
        : invoice.notes,
    });
  }

  async cancel(id: string) {
    const invoice = await this.repository.findById(id);
    if (!invoice) {
      throw new NotFoundException(`Faktur dengan ID ${id} tidak ditemukan`);
    }

    if (invoice.status === "PAID") {
      throw new ConflictException(
        `Faktur yang sudah lunas tidak dapat dibatalkan`,
      );
    }

    return this.repository.update(id, {
      status: "CANCELLED",
    });
  }
}
