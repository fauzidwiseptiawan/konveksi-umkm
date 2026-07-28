import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { Prisma } from "@prisma/client";

@Injectable()
export class DesignsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(args: Prisma.DesignFindManyArgs) {
    return this.prisma.design.findMany(args);
  }

  async count(where: Prisma.DesignWhereInput) {
    return this.prisma.design.count({ where });
  }

  async findById(id: string, include?: Prisma.DesignInclude) {
    return this.prisma.design.findUnique({ where: { id }, include });
  }

  async findByOrderId(orderId: string, include?: Prisma.DesignInclude) {
    return this.prisma.design.findUnique({ where: { orderId }, include });
  }

  async findByPublicToken(publicToken: string, include?: Prisma.DesignInclude) {
    return this.prisma.design.findUnique({ where: { publicToken }, include });
  }

  async create(data: Prisma.DesignCreateInput, include?: Prisma.DesignInclude) {
    return this.prisma.design.create({ data, include });
  }

  async update(
    id: string,
    data: Prisma.DesignUpdateInput,
    include?: Prisma.DesignInclude,
  ) {
    return this.prisma.design.update({ where: { id }, data, include });
  }

  async createRevision(data: Prisma.DesignRevisionCreateInput) {
    return this.prisma.designRevision.create({ data });
  }

  async findRevisionById(id: string) {
    return this.prisma.designRevision.findUnique({
      where: { id },
      include: {
        design: true,
        processingJob: true,
        placements: {
          include: {
            template: true,
          },
        },
      },
    });
  }

  async countRevisionsByDesign(designId: string): Promise<number> {
    return this.prisma.designRevision.count({ where: { designId } });
  }

  async findProcessingJobById(jobId: string) {
    return this.prisma.designProcessingJob.findUnique({
      where: { id: jobId },
      include: {
        revision: {
          include: {
            design: true,
          },
        },
      },
    });
  }

  async findProcessingJobByRevisionId(revisionId: string) {
    return this.prisma.designProcessingJob.findUnique({
      where: { revisionId },
    });
  }

  async createMockupTemplate(data: Prisma.MockupTemplateCreateInput) {
    return this.prisma.mockupTemplate.create({ data });
  }

  async findMockupTemplatesByProduct(productId: string) {
    return this.prisma.mockupTemplate.findMany({
      where: { productId },
    });
  }

  async saveDesignPlacement(data: {
    revisionId: string;
    templateId: string;
    positionX: number;
    positionY: number;
    scale: number;
    rotation: number;
    blendMode: string;
    canvasDimensions: any;
  }) {
    return this.prisma.designPlacement.create({
      data: {
        revisionId: data.revisionId,
        templateId: data.templateId,
        positionX: data.positionX,
        positionY: data.positionY,
        scale: data.scale,
        rotation: data.rotation,
        blendMode: data.blendMode,
        canvasDimensions: data.canvasDimensions,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.design.delete({ where: { id } });
  }
}
