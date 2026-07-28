import { PrismaClient } from "@prisma/client";

export async function seedRawMaterials(prisma: PrismaClient) {
  console.log("🧵 [Level 3] Seeding Raw Materials...");

  const rawCombed = await prisma.rawMaterial.upsert({
    where: { code: "RAW-COTTON-30S" },
    update: {
      name: "Kain Katun Combed 30s (Hitam)",
      unit: "meter",
      stock: 500.0,
      minStock: 50.0,
      description: "Kain katun combed 30s premium warna hitam reaktif",
    },
    create: {
      name: "Kain Katun Combed 30s (Hitam)",
      code: "RAW-COTTON-30S",
      unit: "meter",
      stock: 500.0,
      minStock: 50.0,
      description: "Kain katun combed 30s premium warna hitam reaktif",
    },
  });

  const rawDrill = await prisma.rawMaterial.upsert({
    where: { code: "RAW-DRILL-AMERICA" },
    update: {
      name: "Kain American Drill (Navy)",
      unit: "meter",
      stock: 350.0,
      minStock: 40.0,
      description: "Kain american drill tebal untuk kemeja seragam kerja",
    },
    create: {
      name: "Kain American Drill (Navy)",
      code: "RAW-DRILL-AMERICA",
      unit: "meter",
      stock: 350.0,
      minStock: 40.0,
      description: "Kain american drill tebal untuk kemeja seragam kerja",
    },
  });

  const rawFleece = await prisma.rawMaterial.upsert({
    where: { code: "RAW-FLEECE-COTTON" },
    update: {
      name: "Kain Fleece Cotton (Abu Misty)",
      unit: "meter",
      stock: 200.0,
      minStock: 30.0,
      description: "Kain fleece lembut hangat untuk bahan jaket hoodie",
    },
    create: {
      name: "Kain Fleece Cotton (Abu Misty)",
      code: "RAW-FLEECE-COTTON",
      unit: "meter",
      stock: 200.0,
      minStock: 30.0,
      description: "Kain fleece lembut hangat untuk bahan jaket hoodie",
    },
  });

  const rawThread = await prisma.rawMaterial.upsert({
    where: { code: "RAW-THREAD-POLY" },
    update: {
      name: "Benang Jahit Polyester (Spool 5000m)",
      unit: "roll",
      stock: 100.0,
      minStock: 10.0,
      description: "Benang jahit kualitas tinggi tidak mudah putus",
    },
    create: {
      name: "Benang Jahit Polyester (Spool 5000m)",
      code: "RAW-THREAD-POLY",
      unit: "roll",
      stock: 100.0,
      minStock: 10.0,
      description: "Benang jahit kualitas tinggi tidak mudah putus",
    },
  });

  const rawButton = await prisma.rawMaterial.upsert({
    where: { code: "RAW-BUTTON-SHIRT" },
    update: {
      name: "Kancing Kemeja 4 Lubang (Putih)",
      unit: "pcs",
      stock: 5000.0,
      minStock: 500.0,
      description: "Kancing kemeja standar diameter 1.1cm",
    },
    create: {
      name: "Kancing Kemeja 4 Lubang (Putih)",
      code: "RAW-BUTTON-SHIRT",
      unit: "pcs",
      stock: 5000.0,
      minStock: 500.0,
      description: "Kancing kemeja standar diameter 1.1cm",
    },
  });

  console.log(`  ✅ 5 Raw Materials seeded (Auto Prisma UUIDs).\n`);
  return { rawCombed, rawDrill, rawFleece, rawThread, rawButton };
}
