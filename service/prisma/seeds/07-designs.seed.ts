import { PrismaClient, DesignStatus } from "@prisma/client";

export async function seedDesigns(
  prisma: PrismaClient,
  ordersMap: Record<string, any>,
) {
  console.log("🎨 [Level 7] Seeding Designs & Design Revisions...");

  const { order1, order2, order3 } = ordersMap;

  // Design 1 for Order 1 (PT Maju Bersama) - Status: APPROVED (2 Revisions)
  const design1 = await prisma.design.upsert({
    where: { orderId: order1.id },
    update: {
      status: DesignStatus.APPROVED,
      activeVersion: 2,
      publicToken: "tok_design_ord1_maju_bersama_2026",
    },
    create: {
      orderId: order1.id,
      status: DesignStatus.APPROVED,
      activeVersion: 2,
      publicToken: "tok_design_ord1_maju_bersama_2026",
      revisions: {
        create: [
          {
            versionNumber: 1,
            fileUrl: "/uploads/designs/ord-0001-v1.pdf",
            notes:
              "Mockup desain awal Kemeja PDH Bordir Logo PT Maju Bersama (Saku Kiri & Punggung)",
            uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
          {
            versionNumber: 2,
            fileUrl: "/uploads/designs/ord-0001-v2.pdf",
            notes:
              "Revisi v2: Penyesuaian posisi bordir logo saku kiri + warna benang emas Metallic Pantone 871C. Disetujui Klien.",
            uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Design 2 for Order 2 (CV Seragam Indonesia) - Status: REVISION_REQUESTED (1 Revision)
  const design2 = await prisma.design.upsert({
    where: { orderId: order2.id },
    update: {
      status: DesignStatus.REVISION_REQUESTED,
      activeVersion: 1,
      publicToken: "tok_design_ord2_seragam_indo_2026",
    },
    create: {
      orderId: order2.id,
      status: DesignStatus.REVISION_REQUESTED,
      activeVersion: 1,
      publicToken: "tok_design_ord2_seragam_indo_2026",
      revisions: {
        create: [
          {
            versionNumber: 1,
            fileUrl: "/uploads/designs/ord-0002-v1.png",
            notes:
              "Mockup Kaos Sablon Plastisol 2 Warna (Depan & Belakang). Klien meminta penyesuaian font pada teks bagian belakang.",
            uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  // Design 3 for Order 3 (Budi Santoso) - Status: APPROVED (1 Revision)
  const design3 = await prisma.design.upsert({
    where: { orderId: order3.id },
    update: {
      status: DesignStatus.APPROVED,
      activeVersion: 1,
      publicToken: "tok_design_ord3_hoodie_budi_2026",
    },
    create: {
      orderId: order3.id,
      status: DesignStatus.APPROVED,
      activeVersion: 1,
      publicToken: "tok_design_ord3_hoodie_budi_2026",
      revisions: {
        create: [
          {
            versionNumber: 1,
            fileUrl: "/uploads/designs/ord-0003-v1.pdf",
            notes:
              "Mockup Hoodie Cotton Fleece Bordir Emblem Komunitas Motor - Final Approved",
            uploadedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
          },
        ],
      },
    },
  });

  console.log(
    `  ✅ 3 Realistic Designs & Revisions seeded (Auto Prisma UUIDs).\n`,
  );
  return { design1, design2, design3 };
}
