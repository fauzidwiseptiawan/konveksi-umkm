import { Controller, Get, Put, Param, Query, Body, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ReportsService } from "./reports.service";
import { QueryReportDto } from "./dto/query-report.schema";
import { UpdateAlertRuleDto } from "./dto/update-alert-rule.schema";
import { PermissionsGuard } from "../../common/guards/permissions.guard";
import { Permissions } from "../../common/decorators/permissions.decorator";
import { PERMISSIONS } from "../../common/constants/permission.constants";
import { AlertType } from "@prisma/client";
import {
  ApiGetExecutiveDashboard,
  ApiGetProductionReport,
  ApiGetInventoryReport,
  ApiGetSalesReport,
  ApiGetFinancialReport,
  ApiGetAlerts,
  ApiUpdateAlertRule,
} from "./reports.swagger";

@ApiTags("Reports & Analytics")
@Controller("reports")
@UseGuards(PermissionsGuard)
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get("executive-dashboard")
  @Permissions(PERMISSIONS.REPORT.VIEW_EXECUTIVE)
  @ApiGetExecutiveDashboard()
  async getExecutiveDashboard(@Query() query: QueryReportDto) {
    return this.service.getExecutiveDashboard(query);
  }

  @Get("production")
  @Permissions(PERMISSIONS.REPORT.VIEW_OPERATIONAL)
  @ApiGetProductionReport()
  async getProductionReport(@Query() query: QueryReportDto) {
    return this.service.getProductionReport(query);
  }

  @Get("inventory")
  @Permissions(PERMISSIONS.REPORT.VIEW_OPERATIONAL)
  @ApiGetInventoryReport()
  async getInventoryReport(@Query() query: QueryReportDto) {
    return this.service.getInventoryReport(query);
  }

  @Get("sales")
  @Permissions(PERMISSIONS.REPORT.VIEW_SALES)
  @ApiGetSalesReport()
  async getSalesReport(@Query() query: QueryReportDto) {
    return this.service.getSalesReport(query);
  }

  @Get("financial")
  @Permissions(PERMISSIONS.REPORT.VIEW_EXECUTIVE)
  @ApiGetFinancialReport()
  async getFinancialReport(@Query() query: QueryReportDto) {
    return this.service.getFinancialReport(query);
  }

  @Get("alerts")
  @Permissions(PERMISSIONS.REPORT.VIEW_OPERATIONAL)
  @ApiGetAlerts()
  async getAlerts() {
    return this.service.getAlerts();
  }

  @Put("alert-rules/:type")
  @Permissions(PERMISSIONS.REPORT.VIEW_EXECUTIVE)
  @ApiUpdateAlertRule()
  async updateAlertRule(
    @Param("type") type: AlertType,
    @Body() dto: UpdateAlertRuleDto,
  ) {
    return this.service.updateAlertRule(type, dto);
  }
}
