import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../../database/prisma.service";
import { ProductsRepository } from "./products.repository";
import { CreateProductInput } from "./dto/create-product.schema";
import { UpdateProductInput } from "./dto/update-product.schema";
import { QueryProductInput } from "./dto/query-product.schema";
import { SetProductMaterialsInput } from "./dto/set-product-materials.schema";

@Injectable()
export class ProductsService {
  constructor(
    private readonly repository: ProductsRepository,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: QueryProductInput) {
    const { page, limit, sort, order, search, status, include } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";
    const includeRelations = include !== false;

    const where: any = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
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
                materials: {
                  include: {
                    rawMaterial: true,
                  },
                },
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
    const product = await this.repository.findById(id, {
      materials: {
        include: {
          rawMaterial: true,
        },
      },
    });

    if (!product || product.deletedAt) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }

    return product;
  }

  async create(data: CreateProductInput) {
    const existing = await this.repository.findBySku(data.sku);
    if (existing && !existing.deletedAt) {
      throw new ConflictException(`SKU '${data.sku}' sudah digunakan`);
    }

    return this.repository.create({
      name: data.name,
      sku: data.sku,
      price: data.price,
      unit: data.unit,
      description: data.description,
      status: data.status as any,
    });
  }

  async update(id: string, data: UpdateProductInput) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }

    if (data.sku && data.sku !== existing.sku) {
      const duplicate = await this.repository.findBySku(data.sku);
      if (duplicate && !duplicate.deletedAt && duplicate.id !== id) {
        throw new ConflictException(`SKU '${data.sku}' sudah digunakan`);
      }
    }

    return this.repository.update(id, data as any);
  }

  async setMaterials(productId: string, input: SetProductMaterialsInput) {
    const product = await this.repository.findById(productId);
    if (!product || product.deletedAt) {
      throw new NotFoundException(
        `Produk dengan ID ${productId} tidak ditemukan`,
      );
    }

    // Validasi semua rawMaterialId ada dan tidak di-soft-delete
    const rawMaterialIds = input.materials.map((m) => m.rawMaterialId);
    const uniqueRawMaterialIds = Array.from(new Set(rawMaterialIds));
    const existingMaterials = await this.prisma.rawMaterial.findMany({
      where: { id: { in: uniqueRawMaterialIds }, deletedAt: null },
      select: { id: true },
    });

    if (existingMaterials.length !== uniqueRawMaterialIds.length) {
      const foundIds = existingMaterials.map((m) => m.id);
      const notFound = uniqueRawMaterialIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(
        `Barang baku dengan ID [${notFound.join(", ")}] tidak ditemukan`,
      );
    }

    await this.repository.upsertMaterials(
      productId,
      input.materials.map((m) => ({
        rawMaterialId: m.rawMaterialId,
        quantity: m.quantity,
        unit: m.unit,
        notes: m.notes,
      })),
    );
    return this.findById(productId);
  }

  async getMaterials(productId: string) {
    const product = await this.repository.findById(productId);
    if (!product || product.deletedAt) {
      throw new NotFoundException(
        `Produk dengan ID ${productId} tidak ditemukan`,
      );
    }

    return this.repository.getMaterials(productId);
  }

  async delete(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }

    // Cek apakah produk punya order item aktif
    const activeOrderItems = await this.prisma.orderItem.findFirst({
      where: {
        productId: id,
        order: {
          status: { notIn: ["DELIVERED", "CANCELLED"] },
          deletedAt: null,
        },
      },
    });

    if (activeOrderItems) {
      throw new ConflictException(
        "Produk tidak bisa dihapus karena masih ada di order yang aktif",
      );
    }

    await this.repository.softDelete(id);
    return { message: "Produk berhasil dihapus" };
  }
}
