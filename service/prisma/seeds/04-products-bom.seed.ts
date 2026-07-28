import { PrismaClient, ProductStatus } from "@prisma/client";

export async function seedProductsAndBOM(
  prisma: PrismaClient,
  rawMaterialsMap: Record<string, any>,
) {
  console.log("👕 [Level 4] Seeding Products & Bill of Materials (BOM)...");

  const { rawCombed, rawDrill, rawFleece, rawThread, rawButton } =
    rawMaterialsMap;

  // 1. Product Kaos
  const prodKaos = await prisma.product.upsert({
    where: { sku: "PROD-KAOS-30S" },
    update: {
      name: "Kaos Polos Katun Combed 30s",
      price: 45000,
      unit: "pcs",
      description: "Kaos distro katun combed 30s adem dan lembut",
      status: ProductStatus.ACTIVE,
    },
    create: {
      name: "Kaos Polos Katun Combed 30s",
      sku: "PROD-KAOS-30S",
      price: 45000,
      unit: "pcs",
      description: "Kaos distro katun combed 30s adem dan lembut",
      status: ProductStatus.ACTIVE,
    },
  });

  await prisma.productMaterial.deleteMany({
    where: { productId: prodKaos.id },
  });
  await prisma.productMaterial.createMany({
    data: [
      {
        productId: prodKaos.id,
        rawMaterialId: rawCombed.id,
        quantity: 0.35,
        unit: "meter",
        notes: "Badan & lengan",
      },
      {
        productId: prodKaos.id,
        rawMaterialId: rawThread.id,
        quantity: 0.02,
        unit: "roll",
        notes: "Jahitan obras & rantai",
      },
    ],
  });

  // 2. Product Kemeja
  const prodKemeja = await prisma.product.upsert({
    where: { sku: "PROD-KEMEJA-DRILL" },
    update: {
      name: "Kemeja Seragam Drill Custom",
      price: 125000,
      unit: "pcs",
      description: "Kemeja kerja lapang/kantor bahan American Drill",
      status: ProductStatus.ACTIVE,
    },
    create: {
      name: "Kemeja Seragam Drill Custom",
      sku: "PROD-KEMEJA-DRILL",
      price: 125000,
      unit: "pcs",
      description: "Kemeja kerja lapang/kantor bahan American Drill",
      status: ProductStatus.ACTIVE,
    },
  });

  await prisma.productMaterial.deleteMany({
    where: { productId: prodKemeja.id },
  });
  await prisma.productMaterial.createMany({
    data: [
      {
        productId: prodKemeja.id,
        rawMaterialId: rawDrill.id,
        quantity: 1.5,
        unit: "meter",
        notes: "Pola kemeja lengan panjang",
      },
      {
        productId: prodKemeja.id,
        rawMaterialId: rawThread.id,
        quantity: 0.03,
        unit: "roll",
        notes: "Jahit & krag",
      },
      {
        productId: prodKemeja.id,
        rawMaterialId: rawButton.id,
        quantity: 7.0,
        unit: "pcs",
        notes: "Depan & manset",
      },
    ],
  });

  // 3. Product Hoodie
  const prodHoodie = await prisma.product.upsert({
    where: { sku: "PROD-HOODIE-FLEECE" },
    update: {
      name: "Jaket Hoodie Fleece Custom",
      price: 175000,
      unit: "pcs",
      description: "Jaket hoodie fleece hangat dengan kupluk dan saku depan",
      status: ProductStatus.ACTIVE,
    },
    create: {
      name: "Jaket Hoodie Fleece Custom",
      sku: "PROD-HOODIE-FLEECE",
      price: 175000,
      unit: "pcs",
      description: "Jaket hoodie fleece hangat dengan kupluk dan saku depan",
      status: ProductStatus.ACTIVE,
    },
  });

  await prisma.productMaterial.deleteMany({
    where: { productId: prodHoodie.id },
  });
  await prisma.productMaterial.createMany({
    data: [
      {
        productId: prodHoodie.id,
        rawMaterialId: rawFleece.id,
        quantity: 1.8,
        unit: "meter",
        notes: "Badan, lengan & kupluk",
      },
      {
        productId: prodHoodie.id,
        rawMaterialId: rawThread.id,
        quantity: 0.04,
        unit: "roll",
        notes: "Jahit obras tebal",
      },
    ],
  });

  console.log(
    `  ✅ 3 Products & BOM Compositions created (Auto Prisma UUIDs).\n`,
  );
  return { prodKaos, prodKemeja, prodHoodie };
}
