import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { InvoicesService } from "./invoices.service";
import { CreateInvoiceDto } from "./dto/create-invoice.schema";
import { QueryInvoiceDto } from "./dto/query-invoice.schema";
import { MarkInvoicePaidDto } from "./dto/mark-paid.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllInvoices,
  ApiFindInvoiceById,
  ApiCreateInvoice,
  ApiMarkInvoicePaid,
  ApiCancelInvoice,
} from "./invoices.swagger";

@ApiTags("Invoices")
@Controller("invoices")
@UseGuards(PermissionsGuard)
export class InvoicesController {
  constructor(private readonly service: InvoicesService) {}

  @Get()
  @Permissions(PERMISSIONS.INVOICE.VIEW)
  @ApiFindAllInvoices()
  async findAll(@Query() query: QueryInvoiceDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.INVOICE.VIEW)
  @ApiFindInvoiceById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.INVOICE.CREATE)
  @ApiCreateInvoice()
  async create(@Body() dto: CreateInvoiceDto) {
    return this.service.create(dto);
  }

  @Patch(":id/mark-paid")
  @Permissions(PERMISSIONS.INVOICE.MARK_PAID)
  @ApiMarkInvoicePaid()
  async markAsPaid(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: MarkInvoicePaidDto,
  ) {
    return this.service.markAsPaid(id, dto);
  }

  @Patch(":id/cancel")
  @Permissions(PERMISSIONS.INVOICE.CANCEL)
  @ApiCancelInvoice()
  async cancel(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.cancel(id);
  }
}
