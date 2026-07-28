import {
  PrismaClient,
  ProductionStage,
  ProductionLogStatus,
} from "@prisma/client";

export async function seedProductionLogs(
  prisma: PrismaClient,
  ordersMap: Record<string, any>,
  usersMap: Record<string, any>,
) {
  console.log("🏭 [Level 9] Seeding Production Logs...");

  const { order1, order2, order3 } = ordersMap;
  const { staffUser } = usersMap;

  const existingCount = await prisma.productionLog.count();
  if (existingCount > 0) {
    console.log(
      `  ℹ️ Production logs already seeded (${existingCount} records found).\n`,
    );
    return;
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const logsData = [
    // ----------------------------------------------------
    // Order 1 (ORD-202607-0001: Kemeja PDH PT Maju Bersama)
    // Progress: QC_CHECK IN_PROGRESS
    // ----------------------------------------------------
    {
      orderId: order1.id,
      stage: ProductionStage.SCREEN_PREP,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Persiapan klise film dan pengafdrukan film bordir komputer & sablon film saku",
      startedAt: new Date(now - 3 * dayMs),
      completedAt: new Date(now - 3 * dayMs + 3 * 3600 * 1000),
    },
    {
      orderId: order1.id,
      stage: ProductionStage.SETUP,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Persetelan mesin pembordir otomatis & penyesuaian jarum benang emas",
      startedAt: new Date(now - 2 * dayMs),
      completedAt: new Date(now - 2 * dayMs + 2 * 3600 * 1000),
    },
    {
      orderId: order1.id,
      stage: ProductionStage.PRINTING,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Proses pemotongan bahan American Drill & pembordiran 100 pcs kemeja",
      startedAt: new Date(now - 2 * dayMs + 3 * 3600 * 1000),
      completedAt: new Date(now - 1 * dayMs),
    },
    {
      orderId: order1.id,
      stage: ProductionStage.CURING,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Pressing panas stiker label kerah & pembersihan sisa benang bordir",
      startedAt: new Date(now - 1 * dayMs + 1 * 3600 * 1000),
      completedAt: new Date(now - 1 * dayMs + 3 * 3600 * 1000),
    },
    {
      orderId: order1.id,
      stage: ProductionStage.QC_CHECK,
      staffId: staffUser.id,
      status: ProductionLogStatus.IN_PROGRESS,
      notes: "Inspeksi kerapihan jahitan, kancing, dan ukuran kemeja (80/100 pcs terperiksa)",
      startedAt: new Date(now - 4 * 3600 * 1000),
      completedAt: null,
    },
    {
      orderId: order1.id,
      stage: ProductionStage.PACKING,
      staffId: null,
      status: ProductionLogStatus.PENDING,
      notes: "Pelipat kain, steam uap, dan pengemasan plastik mika tebal per pcs",
      startedAt: null,
      completedAt: null,
    },

    // ----------------------------------------------------
    // Order 2 (ORD-202607-0002: Kaos Sablon CV Seragam Indonesia)
    // Progress: SETUP IN_PROGRESS
    // ----------------------------------------------------
    {
      orderId: order2.id,
      stage: ProductionStage.SCREEN_PREP,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Cetak kalkir & afdruk screen sablon Plastisol 2 warna",
      startedAt: new Date(now - 1 * dayMs),
      completedAt: new Date(now - 1 * dayMs + 4 * 3600 * 1000),
    },
    {
      orderId: order2.id,
      stage: ProductionStage.SETUP,
      staffId: staffUser.id,
      status: ProductionLogStatus.IN_PROGRESS,
      notes: "Setting posisi papan sablon & pencampuran cat tinta Plastisol",
      startedAt: new Date(now - 2 * 3600 * 1000),
      completedAt: null,
    },
    {
      orderId: order2.id,
      stage: ProductionStage.PRINTING,
      staffId: null,
      status: ProductionLogStatus.PENDING,
      notes: "Gesut sablon kaos 200 pcs",
      startedAt: null,
      completedAt: null,
    },
    {
      orderId: order2.id,
      stage: ProductionStage.CURING,
      staffId: null,
      status: ProductionLogStatus.PENDING,
      notes: "Pengeringan conveyor curing 160C",
      startedAt: null,
      completedAt: null,
    },
    {
      orderId: order2.id,
      stage: ProductionStage.QC_CHECK,
      staffId: null,
      status: ProductionLogStatus.PENDING,
      notes: "Pemeriksaan daya rekat sablon & jahitan kaos",
      startedAt: null,
      completedAt: null,
    },
    {
      orderId: order2.id,
      stage: ProductionStage.PACKING,
      staffId: null,
      status: ProductionLogStatus.PENDING,
      notes: "Packing per lusin",
      startedAt: null,
      completedAt: null,
    },

    // ----------------------------------------------------
    // Order 3 (ORD-202607-0003: Hoodie Fleece Budi Santoso)
    // Progress: ALL DONE (DELIVERED)
    // ----------------------------------------------------
    {
      orderId: order3.id,
      stage: ProductionStage.SCREEN_PREP,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Desain bordir komputer emblem komunitas motor",
      startedAt: new Date(now - 7 * dayMs),
      completedAt: new Date(now - 7 * dayMs + 2 * 3600 * 1000),
    },
    {
      orderId: order3.id,
      stage: ProductionStage.SETUP,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Setting kain fleece pada ram bordir",
      startedAt: new Date(now - 6 * dayMs),
      completedAt: new Date(now - 6 * dayMs + 2 * 3600 * 1000),
    },
    {
      orderId: order3.id,
      stage: ProductionStage.PRINTING,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Penjahitan 30 pcs hoodie & pembordiran logo punggung",
      startedAt: new Date(now - 6 * dayMs + 3 * 3600 * 1000),
      completedAt: new Date(now - 5 * dayMs),
    },
    {
      orderId: order3.id,
      stage: ProductionStage.CURING,
      staffId: staffUser.id,
      status: ProductionLogStatus.SKIPPED,
      notes: "Dilewati (Bordir benang tidak memerlukan curing pemanasan sablon)",
      startedAt: new Date(now - 5 * dayMs),
      completedAt: new Date(now - 5 * dayMs),
    },
    {
      orderId: order3.id,
      stage: ProductionStage.QC_CHECK,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "QC lulus 100% tanpa defect",
      startedAt: new Date(now - 4 * dayMs),
      completedAt: new Date(now - 4 * dayMs + 3 * 3600 * 1000),
    },
    {
      orderId: order3.id,
      stage: ProductionStage.PACKING,
      staffId: staffUser.id,
      status: ProductionLogStatus.DONE,
      notes: "Packing kardus kemasan rapi dan siap kirim",
      startedAt: new Date(now - 4 * dayMs + 4 * 3600 * 1000),
      completedAt: new Date(now - 4 * dayMs + 6 * 3600 * 1000),
    },
  ];

  await prisma.productionLog.createMany({
    data: logsData,
  });

  console.log(
    `  ✅ ${logsData.length} Realistic Production Logs seeded (Auto Prisma UUIDs).\n`,
  );
}
