import {
  Controller,
  Get,
  Patch,
  Body,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFiles,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { SystemSettingsService } from "./system-settings.service";
import { UpdateSystemSettingDto } from "./dto/update-system-setting.schema";
import { ApiGetSystemSettings, ApiUpdateSystemSettings } from "./system-settings.swagger";
import { Public } from "../../common/decorators/public.decorator";
import { PermissionsGuard } from "../../common/guards/permissions.guard";
import { Permissions } from "../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../common/constants/permission.constants";

@ApiTags("System Settings")
@Controller("system-settings")
@UseGuards(PermissionsGuard)
export class SystemSettingsController {
  constructor(private readonly settingsService: SystemSettingsService) {}

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiGetSystemSettings()
  async getSettings() {
    return this.settingsService.getSettings();
  }

  @Patch()
  @Permissions(PERMISSIONS.SETTING.UPDATE)
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: "logo", maxCount: 1 },
        { name: "favicon", maxCount: 1 },
      ],
      { storage: memoryStorage() },
    ),
  )
  @ApiUpdateSystemSettings()
  async updateSettings(
    @Body() dto: UpdateSystemSettingDto,
    @UploadedFiles()
    files?: {
      logo?: Express.Multer.File[];
      favicon?: Express.Multer.File[];
    },
  ) {
    const logoFile = files?.logo?.[0];
    const faviconFile = files?.favicon?.[0];

    return this.settingsService.updateSettings(dto, logoFile, faviconFile);
  }
}
