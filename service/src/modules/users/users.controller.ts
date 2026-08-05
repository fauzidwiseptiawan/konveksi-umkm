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
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.schema";
import { UpdateUserDto } from "./dto/update-user.schema";
import { QueryUserDto } from "./dto/query-user.schema";
import { PermissionsGuard } from "../../common/guards/permissions.guard";
import { Permissions } from "../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../common/constants/permission.constants";
import {
  ApiFindAllUsers,
  ApiFindUserById,
  ApiCreateUser,
  ApiUpdateUser,
  ApiDeleteUser,
} from "./users.swagger";

@ApiTags("Users")
@Controller("users")
@UseGuards(PermissionsGuard)
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  @Permissions(PERMISSIONS.USER.VIEW)
  @ApiFindAllUsers()
  async findAll(@Query() query: QueryUserDto) {
    return this.service.findAll(query);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.USER.VIEW)
  @ApiFindUserById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.USER.MANAGE)
  @ApiCreateUser()
  @UseInterceptors(FileInterceptor("avatar", { storage: memoryStorage() }))
  async create(
    @Body() dto: CreateUserDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: "image/.*" }),
        ],
        fileIsRequired: false,
      }),
    )
    avatar?: Express.Multer.File,
  ) {
    return this.service.createUser(dto, avatar);
  }

  @Patch(":id")
  @Permissions(PERMISSIONS.USER.MANAGE)
  @ApiUpdateUser()
  @UseInterceptors(FileInterceptor("avatar", { storage: memoryStorage() }))
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: "image/.*" }),
        ],
        fileIsRequired: false,
      }),
    )
    avatar?: Express.Multer.File,
  ) {
    return this.service.updateUser(id, dto, avatar);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.USER.MANAGE)
  @ApiDeleteUser()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.deleteUser(id);
  }
}
