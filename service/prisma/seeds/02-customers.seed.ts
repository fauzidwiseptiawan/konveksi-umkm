import { PrismaClient } from "@prisma/client";

export async function seedCustomers(prisma: PrismaClient) {
  console.log("👤 [Level 2] Seeding Customers...");

  const c1Data = {
    name: "PT Maju Bersama Garment",
    phone: "081299887766",
    email: "procurement@majubersama.co.id",
    address: "Jl. Industri Raya No. 45, Kawasan Industri Jababeka, Cikarang",
    npwp: "01.234.567.8-012.000",
    notes: "Pelanggan korporat langganan seragam kerja",
  };

  const c2Data = {
    name: "CV Seragam Indonesia",
    phone: "085611223344",
    email: "info@seragamindo.com",
    address: "Jl. Pemuda No. 12, Bandung",
    npwp: "02.888.777.6-401.000",
    notes: "Pesanan tender kemeja drill dan poloshirt",
  };

  const c3Data = {
    name: "Budi Santoso (Komunitas Motor)",
    phone: "087855443322",
    email: "budi.santoso@gmail.com",
    address: "Jl. Tebet Barat Dalam IX No. 8, Jakarta Selatan",
    notes: "Pesanan jaket hoodie fleece komunitas",
  };

  let customer1 = await prisma.customer.findFirst({
    where: { email: c1Data.email },
  });
  if (customer1) {
    customer1 = await prisma.customer.update({
      where: { id: customer1.id },
      data: c1Data,
    });
  } else {
    customer1 = await prisma.customer.create({ data: c1Data });
  }

  let customer2 = await prisma.customer.findFirst({
    where: { email: c2Data.email },
  });
  if (customer2) {
    customer2 = await prisma.customer.update({
      where: { id: customer2.id },
      data: c2Data,
    });
  } else {
    customer2 = await prisma.customer.create({ data: c2Data });
  }

  let customer3 = await prisma.customer.findFirst({
    where: { name: c3Data.name },
  });
  if (customer3) {
    customer3 = await prisma.customer.update({
      where: { id: customer3.id },
      data: c3Data,
    });
  } else {
    customer3 = await prisma.customer.create({ data: c3Data });
  }

  console.log(`  ✅ 3 Customers seeded (Auto Prisma UUIDs).\n`);
  return { customer1, customer2, customer3 };
}
