import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { join } from "path";
import { AppModule } from "./app.module";
import { setupSwagger } from "./config/swagger.config";

async function bootstrap() {
  const logger = new Logger("Bootstrap");
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>("PORT") || 3000;

  // Serve static uploads
  app.useStaticAssets(join(process.cwd(), "uploads"), {
    prefix: "/uploads/",
  });

  // Cookie Parser Middleware
  app.use(cookieParser());

  // CORS Config
  app.enableCors({
    origin: true, // whitelist diisi sesuai domain di prod
    credentials: true,
  });

  // Global Prefix
  app.setGlobalPrefix("api/v1");

  // Setup Swagger OpenAPI (modular di src/config/swagger.config.ts)
  setupSwagger(app, port);

  await app.listen(port);
  logger.log(`🚀 Application running on: http://localhost:${port}/api/v1`);
  logger.log(
    `📚 Swagger documentation available at: http://localhost:${port}/docs`,
  );
}
bootstrap();
