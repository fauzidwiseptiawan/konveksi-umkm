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
  UseInterceptors,
  UploadedFile,
  FileTypeValidator,
  ParseFilePipe,
  MaxFileSizeValidator,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { CustomersService } from "./customers.service";
import { CreateCustomerDto } from "./dto/create-customer.schema";
import { UpdateCustomerDto } from "./dto/update-customer.schema";
import { QueryCustomerDto } from "./dto/query-customer.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllCustomers,
  ApiFindCustomerById,
  ApiCreateCustomer,
  ApiUpdateCustomer,
  ApiDeleteCustomer,
} from "./customers.swagger";

@ApiTags("Customers")
@Controller("customers")
@UseGuards(PermissionsGuard)
export class CustomersController {
  constructor(private readonly service: CustomersService) {}

  @Get()
  @Permissions(PERMISSIONS.CUSTOMER.VIEW)
  @ApiFindAllCustomers()
  async findAll(@Query() query: QueryCustomerDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.CUSTOMER.VIEW)
  @ApiFindCustomerById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.CUSTOMER.CREATE)
  @ApiCreateCustomer()
  @UseInterceptors(FileInterceptor("photo", { storage: memoryStorage() }))
  async create(
    @Body() dto: CreateCustomerDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 3 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: "image/.*" }),
        ],
        fileIsRequired: false,
      }),
    )
    photo?: Express.Multer.File,
  ) {
    return this.service.create(dto, photo);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.CUSTOMER.UPDATE)
  @ApiUpdateCustomer()
  @UseInterceptors(FileInterceptor("photo", { storage: memoryStorage() }))
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateCustomerDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 3 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: "image/.*" }),
        ],
        fileIsRequired: false,
      }),
    )
    photo?: Express.Multer.File,
  ) {
    return this.service.update(id, dto, photo);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.CUSTOMER.DELETE)
  @ApiDeleteCustomer()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }
}
