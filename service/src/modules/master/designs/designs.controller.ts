import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { DesignsService } from "./designs.service";
import { CreateDesignDto } from "./dto/create-design.schema";
import {
  UpdateDesignStatusDto,
  CustomerReviewDto,
} from "./dto/update-design-status.schema";
import { QueryDesignDto } from "./dto/query-design.schema";
import { UploadVectorDesignDto } from "./dto/upload-vector-design.schema";
import { CreateMockupTemplateDto } from "./dto/mockup-template.schema";
import { UpdateDesignPlacementDto } from "./dto/update-design-placement.schema";
import { PermissionsGuard } from "../../../common/guards/permissions.guard";
import { Permissions } from "../../../common/decorators/permissions.decorator";
import { Public } from "../../../common/decorators/public.decorator";
import { PERMISSIONS } from "../../../common/constants/permission.constants";
import {
  ApiFindAllDesigns,
  ApiFindDesignById,
  ApiGetDesignByPublicToken,
  ApiCreateDesign,
  ApiUploadDesignRevision,
  ApiUploadVectorDesign,
  ApiGetDesignJobStatus,
  ApiCreateMockupTemplate,
  ApiGetMockupTemplatesByProduct,
  ApiSaveDesignPlacement,
  ApiChangeDesignStatus,
  ApiApproveDesignPublic,
  ApiRequestRevisionPublic,
  ApiDeleteDesign,
} from "./designs.swagger";

@ApiTags("Designs")
@Controller("designs")
@UseGuards(PermissionsGuard)
export class DesignsController {
  constructor(private readonly service: DesignsService) {}

  @Get()
  @Permissions(PERMISSIONS.DESIGN.VIEW)
  @ApiFindAllDesigns()
  async findAll(@Query() query: QueryDesignDto) {
    return this.service.findAll(query);
  }

  @ApiTags("Customer Dashboard")
  @Get("public/:token")
  @Public()
  @ApiGetDesignByPublicToken()
  async findByPublicToken(@Param("token") token: string) {
    return this.service.findByPublicToken(token);
  }

  @Get("jobs/:jobId")
  @Permissions(PERMISSIONS.DESIGN.VIEW)
  @ApiGetDesignJobStatus()
  async getJobStatus(@Param("jobId", ParseUUIDPipe) jobId: string) {
    return this.service.getJobStatus(jobId);
  }

  @Get("mockup-templates/product/:productId")
  @Permissions(PERMISSIONS.DESIGN.VIEW)
  @ApiGetMockupTemplatesByProduct()
  async getMockupTemplatesByProduct(
    @Param("productId", ParseUUIDPipe) productId: string,
  ) {
    return this.service.getMockupTemplatesByProduct(productId);
  }

  @Get(":id")
  @Permissions(PERMISSIONS.DESIGN.VIEW)
  @ApiFindDesignById()
  async findById(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.findById(id);
  }

  @Post()
  @Permissions(PERMISSIONS.DESIGN.CREATE)
  @ApiCreateDesign()
  async create(@Body() dto: CreateDesignDto) {
    return this.service.create(dto);
  }

  @Post(":id/revisions")
  @Permissions(PERMISSIONS.DESIGN.UPLOAD_REVISION)
  @ApiUploadDesignRevision()
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage() }))
  async uploadRevision(
    @Param("id", ParseUUIDPipe) id: string,
    @Body("notes") notes: string | undefined,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 })],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.service.uploadRevision(id, file, notes);
  }

  @Post(":id/upload-vector")
  @Permissions(PERMISSIONS.DESIGN.UPLOAD_REVISION)
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiUploadVectorDesign()
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage() }))
  async uploadVectorRevision(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UploadVectorDesignDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new MaxFileSizeValidator({ maxSize: 25 * 1024 * 1024 })], // Max 25MB file vektor
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.service.uploadVectorRevision(id, file, dto.notes);
  }

  @Post("mockup-templates")
  @Permissions(PERMISSIONS.DESIGN.CREATE)
  @ApiCreateMockupTemplate()
  async createMockupTemplate(@Body() dto: CreateMockupTemplateDto) {
    return this.service.createMockupTemplate(dto);
  }

  @Post("revisions/:revisionId/placement")
  @Permissions(PERMISSIONS.DESIGN.UPLOAD_REVISION)
  @ApiSaveDesignPlacement()
  async saveDesignPlacement(
    @Param("revisionId", ParseUUIDPipe) revisionId: string,
    @Body() dto: UpdateDesignPlacementDto,
  ) {
    return this.service.saveDesignPlacement(revisionId, dto);
  }

  @Patch(":id/status")
  @Permissions(PERMISSIONS.DESIGN.CHANGE_STATUS)
  @ApiChangeDesignStatus()
  async changeStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateDesignStatusDto,
  ) {
    return this.service.changeStatus(id, dto);
  }

  @ApiTags("Customer Dashboard")
  @Post("public/:token/approve")
  @Public()
  @ApiApproveDesignPublic()
  async approvePublic(
    @Param("token") token: string,
    @Body() dto: CustomerReviewDto,
  ) {
    return this.service.approveViaToken(token, dto.notes);
  }

  @ApiTags("Customer Dashboard")
  @Post("public/:token/revision")
  @Public()
  @ApiRequestRevisionPublic()
  async requestRevisionPublic(
    @Param("token") token: string,
    @Body() dto: CustomerReviewDto,
  ) {
    return this.service.requestRevisionViaToken(token, dto.notes);
  }

  @Delete(":id")
  @Permissions(PERMISSIONS.DESIGN.DELETE)
  @ApiDeleteDesign()
  async delete(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.delete(id);
  }
}
