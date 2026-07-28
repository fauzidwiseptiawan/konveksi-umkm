import { Module } from "@nestjs/common";
import { ProductionLogsController } from "./production-logs.controller";
import { ProductionLogsService } from "./production-logs.service";
import { ProductionLogsRepository } from "./production-logs.repository";

@Module({
  controllers: [ProductionLogsController],
  providers: [ProductionLogsService, ProductionLogsRepository],
  exports: [ProductionLogsService],
})
export class ProductionLogsModule {}
