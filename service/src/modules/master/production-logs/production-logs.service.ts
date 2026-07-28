import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { ProductionLogsRepository } from "./production-logs.repository";
import { UpdateProductionLogInput } from "./dto/update-production-log.schema";
import { QueryProductionLogInput } from "./dto/query-production-log.schema";
import { ProductionStage } from "@prisma/client";

// Urutan tahap produksi sablon
const PRODUCTION_STAGES: ProductionStage[] = [
  "SCREEN_PREP",
  "SETUP",
  "PRINTING",
  "CURING",
  "QC_CHECK",
  "PACKING",
];

const LOG_INCLUDE = {
  order: {
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  },
  staff: { select: { id: true, name: true, email: true } },
};

@Injectable()
export class ProductionLogsService {
  constructor(
    private readonly repository: ProductionLogsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryProductionLogInput) {
    const { page, limit, sort, order, orderId, stage, status, include } = query;
    const skip = (page - 1) * limit;
    const includeRelations = include !== false;

    const where: any = {
      ...(orderId ? { orderId } : {}),
      ...(stage ? { stage } : {}),
      ...(status ? { status } : {}),
    };

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sort]: order },
        skip,
        take: limit,
        ...(includeRelations ? { include: LOG_INCLUDE } : {}),
      }),
      this.repository.count(where),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const log = await this.repository.findById(id, LOG_INCLUDE);
    if (!log) {
      throw new NotFoundException(
        `Log produksi dengan ID ${id} tidak ditemukan`,
      );
    }
    return log;
  }

  async findByOrder(orderId: string) {
    return this.repository.findByOrderId(orderId, LOG_INCLUDE);
  }

  async update(id: string, input: UpdateProductionLogInput) {
    const log = await this.repository.findById(id);
    if (!log) {
      throw new NotFoundException(
        `Log produksi dengan ID ${id} tidak ditemukan`,
      );
    }

    if (input.staffId) {
      const staff = await this.prisma.user.findUnique({
        where: { id: input.staffId },
      });
      if (!staff) {
        throw new BadRequestException(
          `User dengan ID ${input.staffId} tidak ditemukan`,
        );
      }
    }

    const updateData: any = { status: input.status };
    if (input.staffId) updateData.staffId = input.staffId;
    if (input.notes !== undefined) updateData.notes = input.notes;

    if (input.status === "IN_PROGRESS" && !log.startedAt) {
      updateData.startedAt = new Date();
    }
    if (input.status === "DONE" || input.status === "SKIPPED") {
      updateData.completedAt = new Date();
    }

    return this.repository.update(id, updateData, LOG_INCLUDE);
  }

  /**
   * Auto-generate semua tahap produksi saat order masuk status IN_PRODUCTION.
   * Dipanggil dari OrdersService.
   */
  async initStages(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });
    if (!order) return;

    // Cek apakah sudah ada log (idempotent)
    const existing = await this.repository.count({ orderId });
    if (existing > 0) return;

    const stages = PRODUCTION_STAGES.map((stage) => ({
      orderId,
      stage,
      status: "PENDING" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await this.repository.createMany(stages);
  }
}
