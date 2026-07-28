import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { PaymentsRepository } from "./payments.repository";
import { ConfigService } from "@nestjs/config";
import { StorageUtil } from "../../../common/utils/storage.util";
import { CreatePaymentInput } from "./dto/create-payment.schema";
import { QueryPaymentInput } from "./dto/query-payment.schema";

const PAYMENT_INCLUDE = {
  invoice: {
    include: {
      order: {
        include: {
          customer: true,
          items: { include: { product: true } },
        },
      },
    },
  },
};

@Injectable()
export class PaymentsService {
  constructor(
    private readonly repository: PaymentsRepository,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async findAll(query: QueryPaymentInput) {
    const {
      page,
      limit,
      sort,
      order,
      invoiceId,
      type,
      paymentMethod,
      include,
    } = query;
    const skip = (page - 1) * limit;
    const includeRelations = include !== false;

    const where: any = {
      ...(invoiceId ? { invoiceId } : {}),
      ...(type ? { type } : {}),
      ...(paymentMethod ? { paymentMethod } : {}),
    };

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sort]: order },
        skip,
        take: limit,
        ...(includeRelations ? { include: PAYMENT_INCLUDE } : {}),
      }),
      this.repository.count(where),
    ]);

    const appUrl = this.configService.get<string>("app.appUrl", "");
    const mappedData = data.map((p: any) => ({
      ...p,
      proofUrl: StorageUtil.getFullUrl(p.proofUrl, appUrl),
    }));

    return {
      data: mappedData,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const payment = await this.repository.findById(id, PAYMENT_INCLUDE);
    if (!payment) {
      throw new NotFoundException(`Pembayaran dengan ID ${id} tidak ditemukan`);
    }
    const appUrl = this.configService.get<string>("app.appUrl", "");
    return {
      ...payment,
      proofUrl: StorageUtil.getFullUrl(payment.proofUrl, appUrl),
    };
  }

  async create(input: CreatePaymentInput, proofFile?: Express.Multer.File) {
    // Validasi invoice ada
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: input.invoiceId },
      include: {
        order: { select: { totalAmount: true, orderNumber: true } },
      },
    });
    if (!invoice) {
      throw new BadRequestException(
        `Faktur dengan ID ${input.invoiceId} tidak ditemukan`,
      );
    }
    if (invoice.status === "CANCELLED") {
      throw new ConflictException(
        `Faktur sudah dibatalkan, tidak bisa menerima pembayaran`,
      );
    }
    if (invoice.status === "PAID") {
      throw new ConflictException(`Faktur sudah lunas`);
    }

    const totalAmount = Number(invoice.order.totalAmount);
    const alreadyPaid = await this.repository.sumByInvoice(input.invoiceId);
    const remaining = totalAmount - alreadyPaid;

    if (input.amount > remaining) {
      throw new BadRequestException(
        `Nominal pembayaran (${input.amount}) melebihi sisa tagihan (${remaining.toFixed(2)})`,
      );
    }

    return StorageUtil.handleImageUpload({
      newFile: proofFile,
      subFolder: "payments",
      fileNamePrefix: `payment-${input.invoiceId}`,
      options: { maxWidth: 1200, maxHeight: 1200, quality: 85 },
      operation: async (proofUrl) => {
        const payment = await this.repository.create(
          {
            invoice: { connect: { id: input.invoiceId } },
            amount: input.amount,
            paymentMethod: input.paymentMethod,
            type: input.type,
            paidAt: input.paidAt || new Date(),
            proofUrl: proofUrl || undefined,
            notes: input.notes,
          },
          PAYMENT_INCLUDE,
        );

        // Auto-update invoice status
        const newTotalPaid = alreadyPaid + input.amount;
        let newStatus: "PARTIAL_PAID" | "PAID" =
          newTotalPaid >= totalAmount ? "PAID" : "PARTIAL_PAID";

        const invoiceUpdate: any = { status: newStatus };
        if (newStatus === "PAID") {
          invoiceUpdate.paidAt = new Date();
          invoiceUpdate.paymentMethod = input.paymentMethod;
        }

        await this.prisma.invoice.update({
          where: { id: input.invoiceId },
          data: invoiceUpdate,
        });

        const appUrl = this.configService.get<string>("app.appUrl", "");
        return {
          ...payment,
          proofUrl: StorageUtil.getFullUrl((payment as any).proofUrl, appUrl),
        };
      },
    });
  }

  async delete(id: string) {
    const payment = await this.repository.findById(id, {
      invoice: {
        select: {
          id: true,
          status: true,
          order: { select: { totalAmount: true } },
        },
      },
    });
    if (!payment) {
      throw new NotFoundException(`Pembayaran dengan ID ${id} tidak ditemukan`);
    }

    const inv = (payment as any).invoice;
    if (inv.status === "PAID") {
      throw new ConflictException(
        `Pembayaran tidak bisa dihapus karena faktur sudah berstatus LUNAS`,
      );
    }

    // Hapus file bukti jika ada
    if ((payment as any).proofUrl) {
      StorageUtil.deleteFile((payment as any).proofUrl);
    }

    await this.repository.delete(id);

    // Recalculate invoice status
    const remaining = await this.repository.sumByInvoice(inv.id);
    const newStatus = remaining === 0 ? "UNPAID" : "PARTIAL_PAID";
    await this.prisma.invoice.update({
      where: { id: inv.id },
      data: { status: newStatus, paidAt: null, paymentMethod: null },
    });

    return { message: "Pembayaran berhasil dihapus" };
  }
}
