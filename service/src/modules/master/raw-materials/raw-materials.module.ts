import { Module } from "@nestjs/common";
import { RawMaterialsController } from "./raw-materials.controller";
import { RawMaterialsService } from "./raw-materials.service";
import { RawMaterialsRepository } from "./raw-materials.repository";

@Module({
  controllers: [RawMaterialsController],
  providers: [RawMaterialsService, RawMaterialsRepository],
  exports: [RawMaterialsService],
})
export class RawMaterialsModule {}
