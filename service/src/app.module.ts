import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { PrismaModule } from "./database/prisma.module";
import { validateEnv } from "./config/env.schema";
import appConfig from "./config/app.config";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { ZodValidationPipe } from "./common/pipes/zod-validation.pipe";

import { UsersModule } from "./modules/users/users.module";
import { MailModule } from "./modules/mail/mail.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CustomersModule } from "./modules/master/customers/customers.module";
import { RawMaterialsModule } from "./modules/master/raw-materials/raw-materials.module";
import { ProductsModule } from "./modules/master/products/products.module";
import { OrdersModule } from "./modules/master/orders/orders.module";
import { InvoicesModule } from "./modules/master/invoices/invoices.module";
import { DesignsModule } from "./modules/master/designs/designs.module";
import { StockMovementsModule } from "./modules/master/stock-movements/stock-movements.module";
import { ProductionLogsModule } from "./modules/master/production-logs/production-logs.module";
import { PaymentsModule } from "./modules/master/payments/payments.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { RolesModule } from "./modules/roles/roles.module";
import { SystemSettingsModule } from "./modules/system-settings/system-settings.module";
import { MeModule } from "./modules/me/me.module";
import { ChatModule } from "./modules/chat/chat.module";
import { JwtAuthGuard } from "./modules/auth/guards/jwt-auth.guard";
import { AppController } from "./app.controller";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [appConfig],
    }),
    PrismaModule,
    UsersModule,
    MailModule,
    AuthModule,
    RolesModule,
    SystemSettingsModule,
    CustomersModule,
    RawMaterialsModule,
    ProductsModule,
    OrdersModule,
    InvoicesModule,
    DesignsModule,
    StockMovementsModule,
    ProductionLogsModule,
    PaymentsModule,
    ReportsModule,
    MeModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
