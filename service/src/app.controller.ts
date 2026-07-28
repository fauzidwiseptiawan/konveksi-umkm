import {
  Controller,
  Get,
  Query,
  BadRequestException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { createZodDto } from "nestjs-zod";
import { z } from "zod";
import { Public } from "./common/decorators/public.decorator";
import { PrismaService } from "./database/prisma.service";

const TestQuerySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
});

class TestQueryDto extends createZodDto(TestQuerySchema) {}

@ApiTags("Health & Infrastructure Check")
@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get("health")
  @ApiOperation({
    summary: "Health check & status koneksi database PostgreSQL",
    description:
      "Endpoint publik untuk memeriksa kesehatan server, status koneksi database PostgreSQL, durasi uptime, serta penggunaan memori RAM.",
  })
  @ApiResponse({
    status: 200,
    description: "Sistem dan koneksi database PostgreSQL beroperasi normal (Healthy)",
  })
  @ApiResponse({
    status: 503,
    description: "Koneksi database PostgreSQL terputus atau bermasalah (Service Unavailable)",
  })
  async getHealth() {
    const dbStartTime = Date.now();
    let dbStatus = "up";
    let dbLatencyMs = 0;
    let dbErrorMessage: string | null = null;

    try {
      // Eksekusi query ping ringan ke PostgreSQL
      await this.prisma.$queryRaw`SELECT 1`;
      dbLatencyMs = Date.now() - dbStartTime;
    } catch (error: any) {
      dbStatus = "down";
      dbErrorMessage = error.message || "Gagal terhubung ke database PostgreSQL";
    }

    const memUsage = process.memoryUsage();
    const isHealthy = dbStatus === "up";

    const responsePayload = {
      status: isHealthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      environment: process.env.NODE_ENV || "development",
      services: {
        database: {
          provider: "PostgreSQL",
          status: dbStatus,
          latencyMs: dbLatencyMs,
          ...(dbErrorMessage ? { error: dbErrorMessage } : {}),
        },
        memory: {
          heapUsedMb: Number((memUsage.heapUsed / 1024 / 1024).toFixed(2)),
          heapTotalMb: Number((memUsage.heapTotal / 1024 / 1024).toFixed(2)),
          rssMb: Number((memUsage.rss / 1024 / 1024).toFixed(2)),
        },
      },
    };

    if (!isHealthy) {
      throw new ServiceUnavailableException(responsePayload);
    }

    return responsePayload;
  }

  @Public()
  @Get("test-error")
  @ApiOperation({ summary: "Test Exception Filter Global" })
  testError() {
    throw new BadRequestException(
      "This is a test exception to verify HttpExceptionFilter",
    );
  }

  @Public()
  @Get("test-zod")
  @ApiOperation({ summary: "Test Zod Validation Pipe Global" })
  @ApiQuery({
    name: "name",
    required: true,
    description: "Test query string validation",
  })
  testZod(@Query() query: TestQueryDto) {
    return {
      message: "Zod validation passed successfully!",
      query,
    };
  }
}
