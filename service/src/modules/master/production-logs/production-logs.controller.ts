import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ProductionLogsService } from "./production-logs.service";
import { UpdateProductionLogDto } from "./dto/update-production-log.schema";
import { QueryProductionLogDto } from "./dto/query-production-log.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllProductionLogs,
  ApiFindProductionLogById,
  ApiFindProductionLogsByOrder,
  ApiUpdateProductionLog,
} from "./production-logs.swagger";

@ApiTags("Production Logs")
@Controller("production-logs")
@UseGuards(PermissionsGuard)
export class ProductionLogsController {
  constructor(private readonly service: ProductionLogsService) {}

  @Get()
  @Permissions(PERMISSIONS.PRODUCTION_LOG.VIEW)
  @ApiFindAllProductionLogs()
  async findAll(@Query() query: QueryProductionLogDto) {
    return this.service.findAll(query);
  }

  @Get("by-order/:orderId")
  @Permissions(PERMISSIONS.PRODUCTION_LOG.VIEW)
  @ApiFindProductionLogsByOrder()
  async findByOrder(@Param("orderId", ParseUUIDPipe) orderId: string) {
    return this.service.findByOrder(orderId);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.PRODUCTION_LOG.VIEW)
  @ApiFindProductionLogById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.PRODUCTION_LOG.UPDATE)
  @ApiUpdateProductionLog()
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductionLogDto,
  ) {
    return this.service.update(id, dto);
  }
}
