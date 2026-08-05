import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { RolesService } from "./roles.service";
import { CreateRoleSchema, CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleSchema, UpdateRoleDto } from "./dto/update-role.dto";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { PermissionsGuard } from "../../common/guards/permissions.guard";
import { Permissions } from "../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../common/constants/permission.constants";
import {
  ApiGetAllRoles,
  ApiGetAllPermissions,
  ApiGetRoleById,
  ApiCreateRole,
  ApiUpdateRole,
  ApiDeleteRole,
} from "./roles.swagger";

@ApiTags("Roles & Permissions")
@ApiBearerAuth()
@Controller("roles")
@UseGuards(PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Permissions(PERMISSIONS.ROLE.VIEW)
  @ApiGetAllRoles()
  async getAllRoles() {
    return this.rolesService.getAllRoles();
  }

  @Get("permissions")
  @Permissions(PERMISSIONS.ROLE.VIEW)
  @ApiGetAllPermissions()
  async getAllPermissions() {
    return this.rolesService.getAllPermissions();
  }

  @Get(":id")
  @Permissions(PERMISSIONS.ROLE.VIEW)
  @ApiGetRoleById()
  async getRoleById(@Param("id") id: string) {
    return this.rolesService.getRoleById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Permissions(PERMISSIONS.ROLE.CREATE)
  @ApiCreateRole()
  async createRole(
    @Body(new ZodValidationPipe(CreateRoleSchema)) dto: CreateRoleDto,
  ) {
    return this.rolesService.createRole(dto);
  }

  @Put(":id")
  @Permissions(PERMISSIONS.ROLE.UPDATE)
  @ApiUpdateRole()
  async updateRole(
    @Param("id") id: string,
    @Body(new ZodValidationPipe(UpdateRoleSchema)) dto: UpdateRoleDto,
  ) {
    return this.rolesService.updateRole(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Permissions(PERMISSIONS.ROLE.DELETE)
  @ApiDeleteRole()
  async deleteRole(@Param("id") id: string) {
    await this.rolesService.deleteRole(id);
  }
}
