import { PrismaClient, OrderStatus, OrderItemSize } from "@prisma/client";

export async function seedOrders(
  prisma: PrismaClient,
  customersMap: Record<string, any>,
  productsMap: Record<string, any>,
) {
  console.log("📦 [Level 5] Seeding Orders & Order Items...");

  const { customer1, customer2, customer3 } = customersMap;
  const { prodKaos, prodKemeja, prodHoodie } = productsMap;

  // Order 1: PENDING (PT Maju Bersama)
  const order1 = await prisma.order.upsert({
    where: { orderNumber: "ORD-202607-0001" },
    update: {
      customerId: customer1.id,
      status: OrderStatus.PENDING,
      notes: "DP 50% sudah diterima via transfer Bank Mandiri",
      totalAmount: 12500000.0,
      orderedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    create: {
      orderNumber: "ORD-202607-0001",
      customerId: customer1.id,
      status: OrderStatus.PENDING,
      notes: "DP 50% sudah diterima via transfer Bank Mandiri",
      totalAmount: 12500000.0,
      orderedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: prodKemeja.id,
            size: OrderItemSize.L,
            quantity: 50,
            unitPrice: 125000,
            subtotal: 6250000,
            notes: "Bordir logo PT Maju Bersama di saku kiri",
          },
          {
            productId: prodKemeja.id,
            size: OrderItemSize.XL,
            quantity: 50,
            unitPrice: 125000,
            subtotal: 6250000,
            notes: "Bordir logo PT Maju Bersama di saku kiri",
          },
        ],
      },
    },
  });

  // Order 2: CONFIRMED (CV Seragam Indonesia)
  const order2 = await prisma.order.upsert({
    where: { orderNumber: "ORD-202607-0002" },
    update: {
      customerId: customer2.id,
      status: OrderStatus.CONFIRMED,
      notes: "Order dikonfirmasi, menunggu pemotongan bahan baku",
      totalAmount: 9000000.0,
      orderedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    create: {
      orderNumber: "ORD-202607-0002",
      customerId: customer2.id,
      status: OrderStatus.CONFIRMED,
      notes: "Order dikonfirmasi, menunggu pemotongan bahan baku",
      totalAmount: 9000000.0,
      orderedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: prodKaos.id,
            size: OrderItemSize.M,
            quantity: 100,
            unitPrice: 45000,
            subtotal: 4500000,
            notes: "Sablon depan 2 warna",
          },
          {
            productId: prodKaos.id,
            size: OrderItemSize.L,
            quantity: 100,
            unitPrice: 45000,
            subtotal: 4500000,
            notes: "Sablon depan 2 warna",
          },
        ],
      },
    },
  });

  // Order 3: DELIVERED (Budi Santoso)
  const order3 = await prisma.order.upsert({
    where: { orderNumber: "ORD-202607-0003" },
    update: {
      customerId: customer3.id,
      status: OrderStatus.DELIVERED,
      deliveredAt: new Date(),
      notes: "Pesanan selesai dan diambil oleh pemesan",
      totalAmount: 5250000.0,
      orderedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
    create: {
      orderNumber: "ORD-202607-0003",
      customerId: customer3.id,
      status: OrderStatus.DELIVERED,
      deliveredAt: new Date(),
      notes: "Pesanan selesai dan diambil oleh pemesan",
      totalAmount: 5250000.0,
      orderedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      items: {
        create: [
          {
            productId: prodHoodie.id,
            size: OrderItemSize.L,
            quantity: 30,
            unitPrice: 175000,
            subtotal: 5250000,
            notes: "Bordir emblem punggung komunitas",
          },
        ],
      },
    },
  });

  console.log(
    `  ✅ 3 Orders with detailed items created (Auto Prisma UUIDs).\n`,
  );
  return { order1, order2, order3 };
}
