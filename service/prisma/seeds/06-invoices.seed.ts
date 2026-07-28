import { PrismaClient, InvoiceStatus } from "@prisma/client";

export async function seedInvoices(
  prisma: PrismaClient,
  ordersMap: Record<string, any>,
) {
  console.log("📄 [Level 6] Seeding Invoices...");

  const { order2, order3 } = ordersMap;

  // Invoice 1: PARTIAL_PAID (For Order 2 - CONFIRMED)
  const inv1 = await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-202607-0001" },
    update: {
      orderId: order2.id,
      status: InvoiceStatus.PARTIAL_PAID,
      issuedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      notes: "Jatuh tempo 7 hari sejak order dikonfirmasi. DP 50% sudah dibayar.",
    },
    create: {
      invoiceNumber: "INV-202607-0001",
      orderId: order2.id,
      status: InvoiceStatus.PARTIAL_PAID,
      issuedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      notes: "Jatuh tempo 7 hari sejak order dikonfirmasi. DP 50% sudah dibayar.",
    },
  });

  // Invoice 2: PAID (For Order 3 - DELIVERED)
  const inv2 = await prisma.invoice.upsert({
    where: { invoiceNumber: "INV-202607-0002" },
    update: {
      orderId: order3.id,
      status: InvoiceStatus.PAID,
      issuedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      paymentMethod: "TRANSFER",
      notes: "Lunas saat pengambilan barang di konveksi",
    },
    create: {
      invoiceNumber: "INV-202607-0002",
      orderId: order3.id,
      status: InvoiceStatus.PAID,
      issuedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      paymentMethod: "TRANSFER",
      notes: "Lunas saat pengambilan barang di konveksi",
    },
  });

  console.log(`  ✅ 2 Invoices created (Auto Prisma UUIDs).\n`);

  return { inv1, inv2 };
}
