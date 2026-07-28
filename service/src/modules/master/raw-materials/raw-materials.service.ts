import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { RawMaterialsRepository } from "./raw-materials.repository";
import { CreateRawMaterialInput } from "./dto/create-raw-material.schema";
import { UpdateRawMaterialInput } from "./dto/update-raw-material.schema";
import { QueryRawMaterialInput } from "./dto/query-raw-material.schema";
import { AdjustStockInput } from "./dto/adjust-stock.schema";

@Injectable()
export class RawMaterialsService {
  constructor(private readonly repository: RawMaterialsRepository) {}

  async findAll(query: QueryRawMaterialInput) {
    const { page, limit, sort, order, search, lowStock, include } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";
    const includeRelations = include !== false;

    const where: any = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { code: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    // Filter stok di bawah minimum
    if (lowStock) {
      where.AND = [{ stock: { lt: { _ref: "minStock" } } }];
    }

    const [data, total] = await Promise.all([
      this.repository.findAll({
        where,
        orderBy: { [sortField]: sortOrder },
        skip,
        take: limit,
        ...(includeRelations
          ? {
              include: {
                productMaterials: { include: { product: true } },
                stockMovements: { take: 10, orderBy: { movedAt: "desc" } },
              },
            }
          : {}),
      }),
      this.repository.count(where),
    ]);

    const mappedData = data.map((m) => ({
      ...m,
      belowMinStock: m.stock < m.minStock,
    }));

    return {
      data: mappedData,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const material = await this.repository.findById(id, {
      productMaterials: { include: { product: true } },
      stockMovements: { take: 10, orderBy: { movedAt: "desc" } },
    });

    if (!material || material.deletedAt) {
      throw new NotFoundException(
        `Barang baku dengan ID ${id} tidak ditemukan`,
      );
    }

    return {
      ...material,
      belowMinStock: material.stock < material.minStock,
    };
  }

  async create(data: CreateRawMaterialInput) {
    const existing = await this.repository.findByCode(data.code);
    if (existing && !existing.deletedAt) {
      throw new ConflictException(
        `Kode barang baku '${data.code}' sudah digunakan`,
      );
    }

    const material = await this.repository.create({
      name: data.name,
      code: data.code,
      unit: data.unit,
      stock: data.stock,
      minStock: data.minStock,
      description: data.description,
    });
    return {
      ...material,
      belowMinStock: material.stock < material.minStock,
    };
  }

  async update(id: string, data: UpdateRawMaterialInput) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(
        `Barang baku dengan ID ${id} tidak ditemukan`,
      );
    }

    if (data.code && data.code !== existing.code) {
      const duplicate = await this.repository.findByCode(data.code);
      if (duplicate && !duplicate.deletedAt && duplicate.id !== id) {
        throw new ConflictException(
          `Kode barang baku '${data.code}' sudah digunakan`,
        );
      }
    }

    const material = await this.repository.update(id, data);
    return {
      ...material,
      belowMinStock: material.stock < material.minStock,
    };
  }

  async adjustStock(id: string, input: AdjustStockInput) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(
        `Barang baku dengan ID ${id} tidak ditemukan`,
      );
    }

    const newStock = existing.stock + input.delta;
    if (newStock < 0) {
      throw new BadRequestException(
        `Stok tidak cukup. Stok saat ini: ${existing.stock}, pengurangan: ${Math.abs(input.delta)}`,
      );
    }

    const material = await this.repository.incrementStock(id, input.delta);
    return {
      ...material,
      belowMinStock: material.stock < material.minStock,
      adjustedBy: input.delta,
      note: input.note,
    };
  }

  async delete(id: string) {
    const existing = await this.repository.findById(id, {
      productMaterials: true,
    });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(
        `Barang baku dengan ID ${id} tidak ditemukan`,
      );
    }

    if (existing.productMaterials && existing.productMaterials.length > 0) {
      throw new ConflictException(
        `Barang baku tidak bisa dihapus karena masih digunakan di ${existing.productMaterials.length} BOM produk`,
      );
    }

    await this.repository.softDelete(id);
    return { message: "Barang baku berhasil dihapus" };
  }
}
