import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { RawMaterialsService } from "./raw-materials.service";
import { CreateRawMaterialDto } from "./dto/create-raw-material.schema";
import { UpdateRawMaterialDto } from "./dto/update-raw-material.schema";
import { QueryRawMaterialDto } from "./dto/query-raw-material.schema";
import { AdjustStockDto } from "./dto/adjust-stock.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllRawMaterials,
  ApiFindRawMaterialById,
  ApiCreateRawMaterial,
  ApiUpdateRawMaterial,
  ApiAdjustRawMaterialStock,
  ApiDeleteRawMaterial,
} from "./raw-materials.swagger";

@ApiTags("Raw Materials")
@Controller("raw-materials")
@UseGuards(PermissionsGuard)
export class RawMaterialsController {
  constructor(private readonly service: RawMaterialsService) {}

  @Get()
  @Permissions(PERMISSIONS.RAW_MATERIAL.VIEW)
  @ApiFindAllRawMaterials()
  async findAll(@Query() query: QueryRawMaterialDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.RAW_MATERIAL.VIEW)
  @ApiFindRawMaterialById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.RAW_MATERIAL.CREATE)
  @ApiCreateRawMaterial()
  async create(@Body() dto: CreateRawMaterialDto) {
    return this.service.create(dto);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.RAW_MATERIAL.UPDATE)
  @ApiUpdateRawMaterial()
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateRawMaterialDto,
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/stock")
  @Permissions(PERMISSIONS.RAW_MATERIAL.ADJUST_STOCK)
  @ApiAdjustRawMaterialStock()
  async adjustStock(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AdjustStockDto,
  ) {
    return this.service.adjustStock(id, dto);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.RAW_MATERIAL.DELETE)
  @ApiDeleteRawMaterial()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }
}
