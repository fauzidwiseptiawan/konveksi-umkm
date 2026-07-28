import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  ParseUUIDPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { PaymentsService } from "./payments.service";
import { CreatePaymentDto } from "./dto/create-payment.schema";
import { QueryPaymentDto } from "./dto/query-payment.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllPayments,
  ApiFindPaymentById,
  ApiCreatePayment,
  ApiDeletePayment,
} from "./payments.swagger";

@ApiTags("Payments")
@Controller("payments")
@UseGuards(PermissionsGuard)
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Get()
  @Permissions(PERMISSIONS.PAYMENT.VIEW)
  @ApiFindAllPayments()
  async findAll(@Query() query: QueryPaymentDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.PAYMENT.VIEW)
  @ApiFindPaymentById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.PAYMENT.CREATE)
  @ApiCreatePayment()
  @UseInterceptors(FileInterceptor("proof", { storage: memoryStorage() }))
  async create(
    @Body() dto: CreatePaymentDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: "image/.*" }),
        ],
        fileIsRequired: false,
      }),
    )
    proof?: Express.Multer.File,
  ) {
    return this.service.create(dto, proof);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.PAYMENT.DELETE)
  @ApiDeletePayment()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }
}
