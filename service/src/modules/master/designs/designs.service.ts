import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { DesignsRepository } from "./designs.repository";
import { ConfigService } from "@nestjs/config";
import { StorageUtil } from "../../../common/utils/storage.util";
import { CreateDesignInput } from "./dto/create-design.schema";
import { UpdateDesignStatusInput } from "./dto/update-design-status.schema";
import { QueryDesignInput } from "./dto/query-design.schema";
import { CreateMockupTemplateDto } from "./dto/mockup-template.schema";
import { UpdateDesignPlacementDto } from "./dto/update-design-placement.schema";
import { VectorProcessingProcessor } from "./processors/vector-processing.processor";
import { randomBytes } from "crypto";

const DEFAULT_DESIGN_INCLUDE = {
  order: {
    include: {
      customer: true,
      items: { include: { product: true } },
    },
  },
  revisions: {
    orderBy: { versionNumber: "desc" as const },
    include: {
      processingJob: true,
      placements: {
        include: {
          template: true,
        },
      },
    },
  },
};

@Injectable()
export class DesignsService {
  constructor(
    private readonly repository: DesignsRepository,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly vectorProcessor: VectorProcessingProcessor,
  ) {}

  private generatePublicToken(): string {
    return randomBytes(32).toString("hex");
  }

  async findAll(query: QueryDesignInput) {
    const { page, limit, sort, order, search, status, orderId, include } = query;
    const skip = (page - 1) * limit;
    const includeRelations = include !== false;

    const where: any = {
      ...(status ? { status } : {}),
      ...(orderId ? { orderId } : {}),
      ...(search
        ? {
            order: {
              OR: [
                { orderNumber: { contains: search, mode: "insensitive" } },
                {
                  customer: {
                    name: { contains: search, mode: "insensitive" },
                  },
                },
              ],
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sort]: order },
        skip,
        take: limit,
        ...(includeRelations ? { include: DEFAULT_DESIGN_INCLUDE } : {}),
      }),
      this.repository.count(where),
    ]);

    return {
      data: data.map((d) => this.mapDesignUrls(d)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const design = await this.repository.findById(id, DEFAULT_DESIGN_INCLUDE);
    if (!design) {
      throw new NotFoundException(`Desain dengan ID ${id} tidak ditemukan`);
    }
    return this.mapDesignUrls(design);
  }

  async findByPublicToken(token: string) {
    const design = await this.repository.findByPublicToken(token, DEFAULT_DESIGN_INCLUDE);
    if (!design) {
      throw new NotFoundException(`Link desain tidak valid atau sudah kadaluarsa`);
    }
    return this.mapDesignUrls(design);
  }

  async create(input: CreateDesignInput) {
    const order = await this.prisma.order.findUnique({
      where: { id: input.orderId, deletedAt: null },
      include: { design: true },
    });
    if (!order) {
      throw new BadRequestException(`Order dengan ID ${input.orderId} tidak ditemukan`);
    }
    if (order.design) {
      throw new ConflictException(`Order '${order.orderNumber}' sudah memiliki desain`);
    }

    const publicToken = this.generatePublicToken();

    const design = await this.repository.create(
      {
        order: { connect: { id: input.orderId } },
        publicToken,
      },
      DEFAULT_DESIGN_INCLUDE,
    );

    return this.mapDesignUrls(design);
  }

  async uploadRevision(id: string, file: Express.Multer.File, notes?: string) {
    const design = await this.repository.findById(id);
    if (!design) {
      throw new NotFoundException(`Desain dengan ID ${id} tidak ditemukan`);
    }

    if (design.status === "APPROVED") {
      throw new ConflictException(
        `Desain yang sudah di-approve tidak bisa direvisi. Buat desain baru jika diperlukan.`,
      );
    }

    const nextVersion = design.activeVersion + 1;
    const isImage = file.mimetype.startsWith("image/");
    let fileUrl: string;

    if (isImage) {
      fileUrl = await StorageUtil.saveAndCompressImage(file, "designs/preview", {
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 82,
        fileNamePrefix: `dsgn-v${nextVersion}`,
      });
    } else {
      fileUrl = await StorageUtil.saveFile(
        file,
        "designs/raw",
        `dsgn-v${nextVersion}`,
      );
    }

    await this.repository.createRevision({
      design: { connect: { id } },
      fileUrl,
      fileOriginalUrl: fileUrl,
      filePngUrl: isImage ? fileUrl : null,
      mimeType: file.mimetype,
      versionNumber: nextVersion,
      notes,
    });

    const updated = await this.repository.update(
      id,
      { activeVersion: nextVersion, status: "SENT" },
      DEFAULT_DESIGN_INCLUDE,
    );

    return this.mapDesignUrls(updated);
  }

  /**
   * Upload file vektor/desain baru dengan pengolahan background async
   */
  async uploadVectorRevision(id: string, file: Express.Multer.File, notes?: string) {
    const design = await this.repository.findById(id);
    if (!design) {
      throw new NotFoundException(`Desain dengan ID ${id} tidak ditemukan`);
    }

    if (design.status === "APPROVED") {
      throw new ConflictException(`Desain yang sudah di-approve tidak bisa direvisi.`);
    }

    const nextVersion = design.activeVersion + 1;
    const fileOriginalUrl = await StorageUtil.saveFile(
      file,
      "designs/raw",
      `design-${id}-v${nextVersion}`,
    );

    // Buat record revisi
    const revision = await this.repository.createRevision({
      design: { connect: { id } },
      fileUrl: fileOriginalUrl,
      fileOriginalUrl,
      mimeType: file.mimetype,
      versionNumber: nextVersion,
      notes,
    });

    await this.repository.update(id, { activeVersion: nextVersion, status: "SENT" });

    // Enqueue job async ke processor
    this.vectorProcessor.processVectorJob({
      revisionId: revision.id,
      originalRelativePath: fileOriginalUrl,
      mimeType: file.mimetype,
      originalFileName: file.originalname,
    }).catch((err) => console.error("Async job trigger error:", err));

    const job = await this.repository.findProcessingJobByRevisionId(revision.id);

    return {
      message: "File vektor berhasil diunggah. Pengolahan preview sedang berjalan di latar belakang.",
      designId: id,
      revisionId: revision.id,
      jobId: job?.id,
      versionNumber: nextVersion,
      status: "PENDING",
    };
  }

  async getJobStatus(jobId: string) {
    const job = await this.repository.findProcessingJobById(jobId);
    if (!job) {
      throw new NotFoundException(`Job pemrosesan dengan ID ${jobId} tidak ditemukan`);
    }

    const appUrl = this.configService.get<string>("app.appUrl", "");
    return {
      ...job,
      revision: {
        ...job.revision,
        fileOriginalUrl: StorageUtil.getFullUrl(job.revision.fileOriginalUrl, appUrl),
        fileSvgUrl: StorageUtil.getFullUrl(job.revision.fileSvgUrl, appUrl),
        filePngUrl: StorageUtil.getFullUrl(job.revision.filePngUrl, appUrl),
      },
    };
  }

  async createMockupTemplate(input: CreateMockupTemplateDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: input.productId },
    });
    if (!product) {
      throw new BadRequestException(`Produk dengan ID ${input.productId} tidak ditemukan`);
    }

    return this.repository.createMockupTemplate({
      product: { connect: { id: input.productId } },
      viewName: input.viewName,
      renderType: input.renderType as any,
      templateImageUrl: input.templateImageUrl,
      printAreaCoords: input.printAreaCoords as any,
      modelGeometry: input.modelGeometry as any,
    });
  }

  async getMockupTemplatesByProduct(productId: string) {
    const appUrl = this.configService.get<string>("app.appUrl", "");
    const templates = await this.repository.findMockupTemplatesByProduct(productId);
    return templates.map((t) => ({
      ...t,
      templateImageUrl: StorageUtil.getFullUrl(t.templateImageUrl, appUrl),
    }));
  }

  async saveDesignPlacement(revisionId: string, input: UpdateDesignPlacementDto) {
    const revision = await this.repository.findRevisionById(revisionId);
    if (!revision) {
      throw new NotFoundException(`Revisi desain dengan ID ${revisionId} tidak ditemukan`);
    }

    return this.repository.saveDesignPlacement({
      revisionId,
      templateId: input.templateId,
      positionX: input.positionX,
      positionY: input.positionY,
      scale: input.scale,
      rotation: input.rotation,
      blendMode: input.blendMode,
      canvasDimensions: input.canvasDimensions,
    });
  }

  async changeStatus(id: string, input: UpdateDesignStatusInput) {
    const design = await this.repository.findById(id);
    if (!design) {
      throw new NotFoundException(`Desain dengan ID ${id} tidak ditemukan`);
    }

    const updated = await this.repository.update(
      id,
      { status: input.status as any },
      DEFAULT_DESIGN_INCLUDE,
    );
    return this.mapDesignUrls(updated);
  }

  async approveViaToken(token: string, notes?: string) {
    const design = await this.repository.findByPublicToken(token, DEFAULT_DESIGN_INCLUDE);
    if (!design) {
      throw new NotFoundException(`Link desain tidak valid`);
    }
    if (design.status === "APPROVED") {
      throw new ConflictException(`Desain sudah disetujui sebelumnya`);
    }
    if (design.activeVersion === 0) {
      throw new BadRequestException(`Belum ada file desain yang diunggah untuk disetujui`);
    }

    const updated = await this.repository.update(
      design.id,
      { status: "APPROVED" },
      DEFAULT_DESIGN_INCLUDE,
    );
    return this.mapDesignUrls(updated);
  }

  async requestRevisionViaToken(token: string, notes?: string) {
    const design = await this.repository.findByPublicToken(token, DEFAULT_DESIGN_INCLUDE);
    if (!design) {
      throw new NotFoundException(`Link desain tidak valid`);
    }
    if (design.status === "APPROVED") {
      throw new ConflictException(`Desain sudah disetujui dan tidak bisa diminta revisi`);
    }

    const updated = await this.repository.update(
      design.id,
      { status: "REVISION_REQUESTED" },
      DEFAULT_DESIGN_INCLUDE,
    );
    return this.mapDesignUrls(updated);
  }

  async delete(id: string) {
    const design = await this.repository.findById(id);
    if (!design) {
      throw new NotFoundException(`Desain dengan ID ${id} tidak ditemukan`);
    }
    await this.repository.delete(id);
    return { message: "Desain berhasil dihapus" };
  }

  private mapDesignUrls(design: any) {
    if (!design) return design;
    const appUrl =
      this.configService.get<string>("app.appUrl") ||
      this.configService.get<string>("APP_URL") ||
      `http://localhost:${this.configService.get<number>("PORT") || 5000}`;

    return {
      ...design,
      publicLink: `${appUrl}/api/v1/designs/public/${design.publicToken}`,
      revisions: (design.revisions || []).map((r: any) => ({
        ...r,
        fileUrl: StorageUtil.getFullUrl(r.fileUrl, appUrl),
        fileOriginalUrl: StorageUtil.getFullUrl(r.fileOriginalUrl, appUrl),
        fileSvgUrl: StorageUtil.getFullUrl(r.fileSvgUrl, appUrl),
        filePngUrl: StorageUtil.getFullUrl(r.filePngUrl, appUrl),
      })),
    };
  }
}
