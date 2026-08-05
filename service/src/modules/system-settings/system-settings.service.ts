import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SystemSettingsRepository } from "./system-settings.repository";
import { UpdateSystemSettingDto } from "./dto/update-system-setting.schema";
import { StorageUtil } from "../../common/utils/storage.util";

@Injectable()
export class SystemSettingsService {
  constructor(
    private readonly repository: SystemSettingsRepository,
    private readonly configService: ConfigService,
  ) {}

  private formatSettingUrls(setting: any) {
    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:4000";

    return {
      ...setting,
      logoUrl: StorageUtil.getFullUrl(setting.logoUrl, appUrl),
      faviconUrl: StorageUtil.getFullUrl(setting.faviconUrl, appUrl),
    };
  }

  async getSettings() {
    const settings = await this.repository.getSettings();
    return this.formatSettingUrls(settings);
  }

  async updateSettings(
    dto: UpdateSystemSettingDto,
    logoFile?: Express.Multer.File,
    faviconFile?: Express.Multer.File,
  ) {
    const current = await this.repository.getSettings();
    const cleanDto = StorageUtil.cleanUndefined(dto);

    let logoUrl = current.logoUrl;
    if (logoFile) {
      logoUrl = await StorageUtil.saveAndCompressImage(logoFile, "settings", {
        maxWidth: 800,
        maxHeight: 800,
        fileNamePrefix: "logo",
      });
      if (current.logoUrl) {
        StorageUtil.deleteFile(current.logoUrl);
      }
    }

    let faviconUrl = current.faviconUrl;
    if (faviconFile) {
      faviconUrl = await StorageUtil.saveAndCompressImage(faviconFile, "settings", {
        maxWidth: 256,
        maxHeight: 256,
        fileNamePrefix: "favicon",
      });
      if (current.faviconUrl) {
        StorageUtil.deleteFile(current.faviconUrl);
      }
    }

    const updated = await this.repository.updateSettings(current.id, {
      ...cleanDto,
      ...(logoUrl !== undefined && { logoUrl }),
      ...(faviconUrl !== undefined && { faviconUrl }),
    });

    return this.formatSettingUrls(updated);
  }
}
