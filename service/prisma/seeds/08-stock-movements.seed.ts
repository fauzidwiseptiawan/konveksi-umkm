import { PrismaClient, StockMovementType } from "@prisma/client";

export async function seedStockMovements(
  prisma: PrismaClient,
  rawMaterialsMap: Record<string, any>,
  ordersMap: Record<string, any>,
) {
  console.log("📦 [Level 8] Seeding Stock Movements...");

  const { rawCombed, rawDrill, rawFleece, rawThread, rawButton } =
    rawMaterialsMap;
  const { order1, order2, order3 } = ordersMap;

  // We can find existing movements or insert new ones idempotently
  const existingCount = await prisma.stockMovement.count();
  if (existingCount > 0) {
    console.log(`  ℹ️ Stock movements already seeded (${existingCount} records found).\n`);
    return;
  }

  const movementsData = [
    // 1. Stock Inbound from Suppliers (Stok Masuk Bahan Baku)
    {
      rawMaterialId: rawCombed.id,
      type: StockMovementType.IN,
      quantity: 600.0,
      notes: "Penerimaan kain Combed 30s 4 roll dari Supplier Toko Bahan Textile Utama",
      movedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawDrill.id,
      type: StockMovementType.IN,
      quantity: 400.0,
      notes: "Penerimaan kain American Drill 3 roll dari Supplier PT Textile Jaya",
      movedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawFleece.id,
      type: StockMovementType.IN,
      quantity: 250.0,
      notes: "Penerimaan kain Fleece Cotton 2 roll dari Supplier PT Textile Jaya",
      movedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawThread.id,
      type: StockMovementType.IN,
      quantity: 120.0,
      notes: "Pembelian Benang Jahit 10 lusin roll Spool 5000m",
      movedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawButton.id,
      type: StockMovementType.IN,
      quantity: 6000.0,
      notes: "Pembelian Kancing Kemeja 4 Lubang 10 gross (6000 pcs)",
      movedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    },

    // 2. Stock Outbound for Production Orders (Pemakaian Bahan Produksi)
    {
      rawMaterialId: rawDrill.id,
      orderId: order1.id,
      type: StockMovementType.OUT,
      quantity: 150.0,
      notes: "Pemakaian 150 meter American Drill untuk 100 pcs Kemeja PDH (ORD-202607-0001)",
      movedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawButton.id,
      orderId: order1.id,
      type: StockMovementType.OUT,
      quantity: 700.0,
      notes: "Pemakaian 700 pcs Kancing Kemeja untuk ORD-202607-0001 (7 kancing/pcs)",
      movedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawCombed.id,
      orderId: order2.id,
      type: StockMovementType.OUT,
      quantity: 100.0,
      notes: "Pemakaian 100 meter Combed 30s untuk 200 pcs Kaos Sablon (ORD-202607-0002)",
      movedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      rawMaterialId: rawFleece.id,
      orderId: order3.id,
      type: StockMovementType.OUT,
      quantity: 48.0,
      notes: "Pemakaian 48 meter Fleece Cotton untuk 30 pcs Hoodie Fleece (ORD-202607-0003)",
      movedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },

    // 3. Stock Waste / Sisa Potongan Cacat (Waste)
    {
      rawMaterialId: rawCombed.id,
      type: StockMovementType.WASTE,
      quantity: 2.5,
      notes: "Sisa kain katun cacat ujung gulungan pabrik",
      movedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    },
  ];

  await prisma.stockMovement.createMany({
    data: movementsData,
  });

  console.log(
    `  ✅ ${movementsData.length} Realistic Stock Movements seeded (Auto Prisma UUIDs).\n`,
  );
}
