import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Put,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dto/create-product.schema";
import { UpdateProductDto } from "./dto/update-product.schema";
import { QueryProductDto } from "./dto/query-product.schema";
import { SetProductMaterialsDto } from "./dto/set-product-materials.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllProducts,
  ApiFindProductById,
  ApiCreateProduct,
  ApiUpdateProduct,
  ApiDeleteProduct,
  ApiGetProductMaterials,
  ApiSetProductMaterials,
} from "./products.swagger";

@ApiTags("Products")
@Controller("products")
@UseGuards(PermissionsGuard)
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  @Permissions(PERMISSIONS.PRODUCT.VIEW)
  @ApiFindAllProducts()
  async findAll(@Query() query: QueryProductDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.PRODUCT.VIEW)
  @ApiFindProductById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.PRODUCT.CREATE)
  @ApiCreateProduct()
  async create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.PRODUCT.UPDATE)
  @ApiUpdateProduct()
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.PRODUCT.DELETE)
  @ApiDeleteProduct()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }

  // BOM Endpoints
  @Get(":id/materials")
  @Permissions(PERMISSIONS.PRODUCT.VIEW)
  @ApiGetProductMaterials()
  async getMaterials(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.getMaterials(id);
  }

  @Put(":id/materials")
  @Permissions(PERMISSIONS.PRODUCT.MANAGE_MATERIALS)
  @ApiSetProductMaterials()
  async setMaterials(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: SetProductMaterialsDto,
  ) {
    return this.service.setMaterials(id, dto);
  }
}
