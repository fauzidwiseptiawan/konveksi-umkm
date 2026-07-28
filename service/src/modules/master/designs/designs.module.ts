import { Module } from "@nestjs/common";
import { DesignsController } from "./designs.controller";
import { DesignsService } from "./designs.service";
import { DesignsRepository } from "./designs.repository";
import { VectorProcessingProcessor } from "./processors/vector-processing.processor";

@Module({
  controllers: [DesignsController],
  providers: [DesignsService, DesignsRepository, VectorProcessingProcessor],
  exports: [DesignsService],
})
export class DesignsModule {}
