import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { CustomersRepository } from "./customers.repository";
import { StorageUtil } from "../../../common/utils/storage.util";
import { ConfigService } from "@nestjs/config";
import { CreateCustomerInput } from "./dto/create-customer.schema";
import { UpdateCustomerInput } from "./dto/update-customer.schema";
import { QueryCustomerInput } from "./dto/query-customer.schema";

@Injectable()
export class CustomersService {
  constructor(
    private readonly repository: CustomersRepository,
    private readonly configService: ConfigService,
  ) {}

  async findAll(query: QueryCustomerInput) {
    const { page, limit, sort, order, search, include } = query;
    const skip = (page - 1) * limit;
    const sortField = sort || "createdAt";
    const sortOrder = order || "desc";
    const includeRelations = include !== false;

    const where = {
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" as const } },
              { phone: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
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
                orders: {
                  where: { deletedAt: null },
                  orderBy: { createdAt: "desc" },
                  include: {
                    items: { include: { product: true } },
                    invoice: true,
                  },
                },
              },
            }
          : {}),
      }),
      this.repository.count(where),
    ]);

    const appUrl = this.configService.get<string>("app.appUrl", "");
    const mappedData = data.map((c) => ({
      ...c,
      photoUrl: StorageUtil.getFullUrl(c.photoUrl, appUrl),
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
    const customer = await this.repository.findById(id, {
      orders: {
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { invoice: true },
      },
    });

    if (!customer || customer.deletedAt) {
      throw new NotFoundException(`Customer dengan ID ${id} tidak ditemukan`);
    }

    const appUrl = this.configService.get<string>("app.appUrl", "");
    return {
      ...customer,
      photoUrl: StorageUtil.getFullUrl(customer.photoUrl, appUrl),
    };
  }

  async create(data: CreateCustomerInput, photoFile?: Express.Multer.File) {
    return StorageUtil.handleImageUpload({
      newFile: photoFile,
      subFolder: "customers",
      fileNamePrefix: data.name,
      operation: async (photoUrl) => {
        const customer = await this.repository.create({
          name: data.name,
          phone: data.phone,
          email: data.email,
          address: data.address,
          npwp: data.npwp,
          notes: data.notes,
          photoUrl,
        });

        const appUrl = this.configService.get<string>("app.appUrl", "");
        return {
          ...customer,
          photoUrl: StorageUtil.getFullUrl(customer.photoUrl, appUrl),
        };
      },
    });
  }

  async update(
    id: string,
    data: UpdateCustomerInput,
    photoFile?: Express.Multer.File,
  ) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Customer dengan ID ${id} tidak ditemukan`);
    }

    const customerName = data.name || existing.name;

    return StorageUtil.handleImageUpload({
      newFile: photoFile,
      oldRelativePath: existing.photoUrl,
      subFolder: "customers",
      fileNamePrefix: customerName,
      operation: async (photoUrl) => {
        const payload = StorageUtil.cleanUndefined({
          ...data,
          ...(photoUrl !== undefined && { photoUrl }),
        });

        const customer = await this.repository.update(id, payload);

        const appUrl = this.configService.get<string>("app.appUrl", "");
        return {
          ...customer,
          photoUrl: StorageUtil.getFullUrl(customer.photoUrl, appUrl),
        };
      },
    });
  }

  async delete(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`Customer dengan ID ${id} tidak ditemukan`);
    }

    // Cek apakah customer punya order aktif
    const activeOrders = await this.repository.findAll({
      where: {
        id,
        orders: {
          some: {
            status: { notIn: ["DELIVERED", "CANCELLED"] },
            deletedAt: null,
          },
        },
      },
    });

    if (activeOrders.length > 0) {
      throw new ConflictException(
        "Customer tidak bisa dihapus karena masih memiliki order aktif",
      );
    }

    if (existing.photoUrl) {
      StorageUtil.deleteFile(existing.photoUrl);
    }

    await this.repository.softDelete(id);
    return { message: "Customer berhasil dihapus" };
  }
}
