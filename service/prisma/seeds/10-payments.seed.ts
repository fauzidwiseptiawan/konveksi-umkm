import { PrismaClient, PaymentMethod, PaymentType } from "@prisma/client";

export async function seedPayments(
  prisma: PrismaClient,
  invoicesMap: Record<string, any>,
) {
  console.log("💳 [Level 10] Seeding Payments...");

  const { inv1, inv2 } = invoicesMap;

  // Payment 1: DP untuk Invoice 1 (50% DP)
  if (inv1) {
    const existingPayment1 = await prisma.payment.findFirst({
      where: { invoiceId: inv1.id, type: PaymentType.DP },
    });

    if (!existingPayment1) {
      await prisma.payment.create({
        data: {
          invoiceId: inv1.id,
          amount: 500000,
          paymentMethod: PaymentMethod.TRANSFER,
          type: PaymentType.DP,
          paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          notes: "Pembayaran DP 50% via Transfer Bank BCA",
        },
      });
    }
  }

  // Payment 2 & 3: DP & Pelunasan FULL untuk Invoice 2
  if (inv2) {
    const existingDp2 = await prisma.payment.findFirst({
      where: { invoiceId: inv2.id, type: PaymentType.DP },
    });

    if (!existingDp2) {
      await prisma.payment.create({
        data: {
          invoiceId: inv2.id,
          amount: 750000,
          paymentMethod: PaymentMethod.QRIS,
          type: PaymentType.DP,
          paidAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          notes: "DP awal 50% via QRIS",
        },
      });
    }

    const existingFull2 = await prisma.payment.findFirst({
      where: { invoiceId: inv2.id, type: PaymentType.FULL },
    });

    if (!existingFull2) {
      await prisma.payment.create({
        data: {
          invoiceId: inv2.id,
          amount: 750000,
          paymentMethod: PaymentMethod.CASH,
          type: PaymentType.FULL,
          paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          notes: "Pelunasan sisa tagihan secara tunai/cash saat pengambilan barang",
        },
      });
    }
  }

  console.log(`  ✅ Payments created (DP, Partial, & Full Payments).\n`);
}
