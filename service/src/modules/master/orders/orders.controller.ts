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
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.schema";
import { UpdateOrderDto } from "./dto/update-order.schema";
import { QueryOrderDto } from "./dto/query-order.schema";
import { ChangeOrderStatusDto } from "./dto/change-order-status.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllOrders,
  ApiFindOrderById,
  ApiCreateOrder,
  ApiUpdateOrder,
  ApiChangeOrderStatus,
  ApiDeleteOrder,
} from "./orders.swagger";

@ApiTags("Orders")
@Controller("orders")
@UseGuards(PermissionsGuard)
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Get()
  @Permissions(PERMISSIONS.ORDER.VIEW)
  @ApiFindAllOrders()
  async findAll(@Query() query: QueryOrderDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.ORDER.VIEW)
  @ApiFindOrderById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.ORDER.CREATE)
  @ApiCreateOrder()
  async create(@Body() dto: CreateOrderDto) {
    return this.service.create(dto);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.ORDER.UPDATE)
  @ApiUpdateOrder()
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderDto,
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/status")
  @Permissions(PERMISSIONS.ORDER.CHANGE_STATUS)
  @ApiChangeOrderStatus()
  async changeStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: ChangeOrderStatusDto,
  ) {
    return this.service.changeStatus(id, dto);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.ORDER.DELETE)
  @ApiDeleteOrder()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }
}
