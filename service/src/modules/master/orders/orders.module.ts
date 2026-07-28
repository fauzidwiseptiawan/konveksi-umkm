import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";
import { OrdersRepository } from "./orders.repository";
import { StockMovementsModule } from "../stock-movements/stock-movements.module";
import { ProductionLogsModule } from "../production-logs/production-logs.module";

@Module({
  imports: [StockMovementsModule, ProductionLogsModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository],
  exports: [OrdersService],
})
export class OrdersModule {}
