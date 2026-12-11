import { Injectable } from "@nestjs/common";
import { ReportsRepository } from "./reports.repository";
import { QueryReportInput } from "./dto/query-report.schema";
import { UpdateAlertRuleInput } from "./dto/update-alert-rule.schema";
import { AlertType } from "@prisma/client";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

@Injectable()
export class ReportsService {
  constructor(private readonly repository: ReportsRepository) {}

  private parseDateRange(query: QueryReportInput) {
    const startDate = query.startDate ? new Date(query.startDate) : undefined;
    const endDate = query.endDate ? new Date(query.endDate) : undefined;
    if (endDate) {
      endDate.setHours(23, 59, 59, 999);
    }
    return { startDate, endDate };
  }

  /**
   * 1. Executive Dashboard (5 KPI Inti + Summary Risk + Text Narrative Insight)
   */
  async getExecutiveDashboard(query: QueryReportInput) {
    const { startDate, endDate } = this.parseDateRange(query);

    const [orders, rawMaterials, invoices, productionLogs] = await Promise.all([
      this.repository.getOrders(startDate, endDate),
      this.repository.getRawMaterials(),
      this.repository.getInvoicesWithPayments(startDate, endDate),
      this.repository.getProductionLogs(startDate, endDate),
    ]);

    // KPI 1: FPY & Reject Rate
    const qcLogs = productionLogs.filter((l) => l.stage === "QC_CHECK");
    const totalQc = qcLogs.length;
    const passedQc = qcLogs.filter((l) => l.status === "DONE").length;
    const fpyRate = totalQc > 0 ? Number(((passedQc / totalQc) * 100).toFixed(1)) : 100;
    const rejectRate = totalQc > 0 ? Number((((totalQc - passedQc) / totalQc) * 100).toFixed(1)) : 0;

    // KPI 2: On-Time Completion Rate
    const completedOrders = orders.filter((o) => o.status === "DELIVERED" || o.status === "READY");
    const onTimeOrders = completedOrders.filter((o) => {
      if (!o.deadline) return true;
      return o.updatedAt <= o.deadline;
    });
    const onTimeCompletionRate =
      completedOrders.length > 0
        ? Number(((onTimeOrders.length / completedOrders.length) * 100).toFixed(1))
        : 100;

    // KPI 3: Stok Kritis Count
    const criticalStockItems = rawMaterials.filter((m) => Number(m.stock) <= Number(m.minStock));
    const criticalStockCount = criticalStockItems.length;

    // KPI 4: Total Omzet vs Estimated Material Usage
    let totalRevenue = 0;
    let totalMaterialUnitsUsed = 0;

    orders.forEach((order) => {
      if (order.status !== "CANCELLED") {
        totalRevenue += Number(order.totalAmount || 0);
        order.items.forEach((item) => {
          item.product.materials.forEach((mat) => {
            totalMaterialUnitsUsed += Number(mat.quantity) * item.quantity;
          });
        });
      }
    });

    const estimatedMargin = totalRevenue > 0 ? Number((((totalRevenue - totalMaterialUnitsUsed * 5000) / totalRevenue) * 100).toFixed(1)) : 0;

    // KPI 5: Total Piutang Outstanding & Overdue (>30 hari)
    let totalUnpaidAR = 0;
    let totalOverdueAR = 0;
    const now = new Date();

    invoices.forEach((inv) => {
      if (inv.status !== "PAID" && inv.status !== "CANCELLED") {
        const orderTotal = Number(inv.order.totalAmount || 0);
        const totalPaid = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const outstanding = Math.max(0, orderTotal - totalPaid);
        totalUnpaidAR += outstanding;

        const ageDays = Math.floor((now.getTime() - new Date(inv.dueAt).getTime()) / (1000 * 3600 * 24));
        if (ageDays > 0) {
          totalOverdueAR += outstanding;
        }
      }
    });

    // Dynamic Health Status & Text Narrative Generation
    let healthStatus: "SEHAT" | "WASPADA" | "KRITIS" = "SEHAT";
    if (criticalStockCount > 3 || totalOverdueAR > 5000000 || fpyRate < 80) {
      healthStatus = criticalStockCount > 8 || totalOverdueAR > 15000000 || fpyRate < 60 ? "KRITIS" : "WASPADA";
    }

    const summaryText = `Kondisi operasional konveksi saat ini dalam status [${healthStatus}]. Total omzet tercatat ${formatRupiah(totalRevenue)} dengan estimasi margin kotor ${estimatedMargin}%. Tingkat pengiriman tepat waktu berada di angka ${onTimeCompletionRate}% dan kelulusan QC FPY sebesar ${fpyRate}%. Terdapat ${criticalStockCount} item bahan baku dalam batas kritis serta total piutang jatuh tempo (overdue) sebesar ${formatRupiah(totalOverdueAR)}.`;

    const insights = [
      `Omzet & Margin: Total pendapatan mencapai ${formatRupiah(totalRevenue)} dengan estimasi margin kotor ${estimatedMargin}%.`,
      `Kualitas Produksi (FPY): Tingkat QC First Pass Yield adalah ${fpyRate}% dengan persentase reject rate ${rejectRate}%.`,
      `Ketepatan Waktu: ${onTimeCompletionRate}% pesanan diselesaikan tepat waktu sesuai deadline yang ditentukan.`,
      `Manajemen Stok: Ada ${criticalStockCount} jenis bahan baku yang berada pada/di bawah batas stok minimum.`,
      `Kesehatan Piutang: Total piutang usaha tertahan adalah ${formatRupiah(totalUnpaidAR)}, di mana ${formatRupiah(totalOverdueAR)} di antaranya telah melebihi tanggal jatuh tempo.`,
    ];

    return {
      period: {
        startDate: startDate ? startDate.toISOString() : "All-time",
        endDate: endDate ? endDate.toISOString() : "All-time",
      },
      kpis: {
        firstPassYieldPercent: fpyRate,
        rejectRatePercent: rejectRate,
        onTimeCompletionRatePercent: onTimeCompletionRate,
        criticalStockCount,
        totalRevenue,
        estimatedMaterialUnitsUsed: totalMaterialUnitsUsed,
        grossMarginPercent: estimatedMargin,
        totalUnpaidAR,
        totalOverdueAR,
      },
      healthStatus,
      summaryText,
      insights,
      activeAlertsCount: criticalStockCount + (totalOverdueAR > 0 ? 1 : 0),
    };
  }

  /**
   * 2. Pilar Produksi & Kualitas
   */
  async getProductionReport(query: QueryReportInput) {
    const { startDate, endDate } = this.parseDateRange(query);
    const [orders, productionLogs] = await Promise.all([
      this.repository.getOrders(startDate, endDate, query.customerId, query.productId),
      this.repository.getProductionLogs(startDate, endDate),
    ]);

    const stageSummary: Record<string, { total: number; done: number; inProgress: number; pending: number }> = {};
    let totalDoneLogs = 0;

    productionLogs.forEach((log) => {
      if (!stageSummary[log.stage]) {
        stageSummary[log.stage] = { total: 0, done: 0, inProgress: 0, pending: 0 };
      }
      stageSummary[log.stage].total += 1;
      if (log.status === "DONE") {
        stageSummary[log.stage].done += 1;
        totalDoneLogs += 1;
      } else if (log.status === "IN_PROGRESS") {
        stageSummary[log.stage].inProgress += 1;
      } else if (log.status === "PENDING") {
        stageSummary[log.stage].pending += 1;
      }
    });

    const cycleTimesHours: number[] = [];
    orders.forEach((o) => {
      if ((o.status === "DELIVERED" || o.status === "READY") && o.createdAt && o.updatedAt) {
        const diffMs = new Date(o.updatedAt).getTime() - new Date(o.createdAt).getTime();
        cycleTimesHours.push(Number((diffMs / (1000 * 3600)).toFixed(1)));
      }
    });

    const avgCycleTimeHours =
      cycleTimesHours.length > 0
        ? Number((cycleTimesHours.reduce((a, b) => a + b, 0) / cycleTimesHours.length).toFixed(1))
        : 0;

    const summaryText = `Evaluasi produksi pada ${orders.length} order menunjukkan rata-rata cycle time pengerjaan adalah ${avgCycleTimeHours} jam. Sebanyak ${totalDoneLogs} dari ${productionLogs.length} log pengerjaan tahap produksi telah diselesaikan dengan sukses.`;

    return {
      totalOrdersEvaluated: orders.length,
      avgCycleTimeHours,
      summaryText,
      stageSummary,
    };
  }

  /**
   * 3. Pilar Material & Stok
   */
  async getInventoryReport(query: QueryReportInput) {
    const { startDate, endDate } = this.parseDateRange(query);
    const [rawMaterials, stockMovements] = await Promise.all([
      this.repository.getRawMaterials(),
      this.repository.getStockMovements(startDate, endDate),
    ]);

    const criticalItems = rawMaterials
      .filter((m) => Number(m.stock) <= Number(m.minStock))
      .map((m) => ({
        id: m.id,
        name: m.name,
        code: m.code,
        currentStock: Number(m.stock),
        minStock: Number(m.minStock),
        unit: m.unit,
        status: Number(m.stock) === 0 ? "OUT_OF_STOCK" : "CRITICAL",
      }));

    let totalWasteQty = 0;
    stockMovements.forEach((m) => {
      if (m.type === "WASTE") {
        totalWasteQty += Number(m.quantity);
      }
    });

    const summaryText = `Sistem mencatat ${rawMaterials.length} jenis bahan baku terdaftar. Terdapat ${criticalItems.length} item bahan baku dalam kondisi stok kritis/habis yang memerlukan restock segera. Total limbah/waste terpangkas adalah ${totalWasteQty} unit.`;

    return {
      totalRawMaterialTypes: rawMaterials.length,
      criticalItemsCount: criticalItems.length,
      criticalItems,
      totalWasteQtyRecorded: totalWasteQty,
      summaryText,
    };
  }

  /**
   * 4. Pilar Penjualan & Customer
   */
  async getSalesReport(query: QueryReportInput) {
    const { startDate, endDate } = this.parseDateRange(query);
    const limit = query.limit || 10;
    const orders = await this.repository.getOrders(startDate, endDate, query.customerId, query.productId);

    const productSalesMap: Record<string, { name: string; sku: string; totalQty: number; totalRevenue: number }> = {};
    const customerSalesMap: Record<string, { name: string; phone: string; orderCount: number; totalSpent: number }> = {};

    let totalRevenue = 0;
    let totalOrders = 0;

    orders.forEach((order) => {
      if (order.status !== "CANCELLED") {
        totalOrders += 1;
        const orderRev = Number(order.totalAmount || 0);
        totalRevenue += orderRev;

        // Customer Stats
        const custId = order.customerId;
        if (!customerSalesMap[custId]) {
          customerSalesMap[custId] = {
            name: order.customer.name,
            phone: order.customer.phone,
            orderCount: 0,
            totalSpent: 0,
          };
        }
        customerSalesMap[custId].orderCount += 1;
        customerSalesMap[custId].totalSpent += orderRev;

        // Product Stats
        order.items.forEach((item) => {
          const pId = item.productId;
          if (!productSalesMap[pId]) {
            productSalesMap[pId] = {
              name: item.product.name,
              sku: item.product.sku,
              totalQty: 0,
              totalRevenue: 0,
            };
          }
          productSalesMap[pId].totalQty += item.quantity;
          productSalesMap[pId].totalRevenue += Number(item.subtotal);
        });
      }
    });

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.totalQty - a.totalQty)
      .slice(0, limit);

    const customerList = Object.values(customerSalesMap);
    const repeatCustomersCount = customerList.filter((c) => c.orderCount > 1).length;
    const repeatCustomerRatePercent =
      customerList.length > 0
        ? Number(((repeatCustomersCount / customerList.length) * 100).toFixed(1))
        : 0;

    const avgOrderValue = totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 0;

    const summaryText = `Total ${totalOrders} transaksi order terproses menghasilkan omzet penjualan ${formatRupiah(totalRevenue)} dengan Average Order Value (AOV) sebesar ${formatRupiah(avgOrderValue)}. Tingkat pelanggan setia (repeat customer) mencapai ${repeatCustomerRatePercent}%.`;

    return {
      totalOrders,
      totalRevenue,
      averageOrderValue: avgOrderValue,
      repeatCustomerRatePercent,
      topProducts,
      topCustomers: customerList.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, limit),
      summaryText,
    };
  }

  /**
   * 5. Pilar Keuangan & AR Aging
   */
  async getFinancialReport(query: QueryReportInput) {
    const { startDate, endDate } = this.parseDateRange(query);
    const invoices = await this.repository.getInvoicesWithPayments(startDate, endDate);

    const now = new Date();
    let currentAR = 0; // 0 - 30 hari
    let overdue30AR = 0; // 31 - 60 hari
    let overdue60AR = 0; // > 60 hari
    let totalUnpaidAR = 0;

    const agingDetails: any[] = [];

    invoices.forEach((inv) => {
      if (inv.status !== "PAID" && inv.status !== "CANCELLED") {
        const orderTotal = Number(inv.order.totalAmount || 0);
        const totalPaid = inv.payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const outstanding = Math.max(0, orderTotal - totalPaid);

        if (outstanding > 0) {
          totalUnpaidAR += outstanding;
          const dueTimestamp = new Date(inv.dueAt).getTime();
          const ageDays = Math.floor((now.getTime() - dueTimestamp) / (1000 * 3600 * 24));

          if (ageDays <= 30) {
            currentAR += outstanding;
          } else if (ageDays <= 60) {
            overdue30AR += outstanding;
          } else {
            overdue60AR += outstanding;
          }

          agingDetails.push({
            invoiceId: inv.id,
            invoiceNumber: inv.invoiceNumber,
            customerName: inv.order.customer.name,
            totalAmount: orderTotal,
            totalPaid,
            outstanding,
            dueAt: inv.dueAt,
            ageDays: Math.max(0, ageDays),
          });
        }
      }
    });

    const summaryText = `Total piutang usaha yang belum dilunasi mencapai ${formatRupiah(totalUnpaidAR)} dari ${agingDetails.length} faktur belum lunas. Sebesar ${formatRupiah(overdue60AR)} diantaranya berumur >60 hari yang membutuhkan penanganan khusus.`;

    return {
      totalUnpaidAR,
      agingBuckets: {
        current0To30Days: currentAR,
        overdue31To60Days: overdue30AR,
        criticalOver60Days: overdue60AR,
      },
      unpaidInvoicesCount: agingDetails.length,
      agingDetails,
      summaryText,
    };
  }

  /**
   * 6. Manajemen Alert Rules
   */
  async getAlerts() {
    const rules = await this.repository.getAlertRules();
    const rawMaterials = await this.repository.getRawMaterials();
    const activeAlerts: any[] = [];

    const stockRule = rules.find((r) => r.type === "CRITICAL_STOCK");
    if (!stockRule || stockRule.isEnabled) {
      const lowStockItems = rawMaterials.filter((m) => Number(m.stock) <= Number(m.minStock));
      if (lowStockItems.length > 0) {
        activeAlerts.push({
          type: "CRITICAL_STOCK",
          title: "Stok Bahan Baku Kritis",
          message: `${lowStockItems.length} bahan baku berada pada/di bawah stok minimum.`,
          severity: "HIGH",
          items: lowStockItems.map((i) => ({ id: i.id, name: i.name, stock: Number(i.stock), minStock: Number(i.minStock) })),
        });
      }
    }

    return {
      totalActiveAlerts: activeAlerts.length,
      alerts: activeAlerts,
      rules,
    };
  }

  async updateAlertRule(type: AlertType, dto: UpdateAlertRuleInput) {
    return this.repository.upsertAlertRule(type, dto.threshold, dto.targetRole, dto.isEnabled);
  }
}
