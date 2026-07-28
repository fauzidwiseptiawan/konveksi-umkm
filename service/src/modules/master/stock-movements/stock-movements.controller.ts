import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { StockMovementsService } from "./stock-movements.service";
import { CreateStockMovementDto } from "./dto/create-stock-movement.schema";
import { QueryStockMovementDto } from "./dto/query-stock-movement.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllStockMovements,
  ApiFindStockMovementById,
  ApiCreateStockMovement,
} from "./stock-movements.swagger";

@ApiTags("Stock Movements")
@Controller("stock-movements")
@UseGuards(PermissionsGuard)
export class StockMovementsController {
  constructor(private readonly service: StockMovementsService) {}

  @Get()
  @Permissions(PERMISSIONS.STOCK_MOVEMENT.VIEW)
  @ApiFindAllStockMovements()
  async findAll(@Query() query: QueryStockMovementDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.STOCK_MOVEMENT.VIEW)
  @ApiFindStockMovementById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.STOCK_MOVEMENT.CREATE)
  @ApiCreateStockMovement()
  async create(@Body() dto: CreateStockMovementDto) {
    return this.service.create(dto);
  }
}
