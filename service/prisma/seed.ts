import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";
import { Pool } from "pg";

import { seedPermissionsRolesUsers } from "./seeds/01-permissions-roles-users.seed";
import { seedCustomers } from "./seeds/02-customers.seed";
import { seedRawMaterials } from "./seeds/03-raw-materials.seed";
import { seedProductsAndBOM } from "./seeds/04-products-bom.seed";
import { seedOrders } from "./seeds/05-orders.seed";
import { seedInvoices } from "./seeds/06-invoices.seed";
import { seedDesigns } from "./seeds/07-designs.seed";
import { seedStockMovements } from "./seeds/08-stock-movements.seed";
import { seedProductionLogs } from "./seeds/09-production-logs.seed";
import { seedPayments } from "./seeds/10-payments.seed";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required in environment");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log(
    "🌱 Starting modular database seeding with automatic Prisma UUIDs...\n",
  );

  try {
    const usersMap = await seedPermissionsRolesUsers(prisma);
    const customersMap = await seedCustomers(prisma);
    const rawMaterialsMap = await seedRawMaterials(prisma);
    const productsMap = await seedProductsAndBOM(prisma, rawMaterialsMap);
    const ordersMap = await seedOrders(prisma, customersMap, productsMap);
    const invoicesMap = await seedInvoices(prisma, ordersMap);
    await seedDesigns(prisma, ordersMap);
    await seedStockMovements(prisma, rawMaterialsMap, ordersMap);
    await seedProductionLogs(prisma, ordersMap, usersMap);
    await seedPayments(prisma, invoicesMap);

    console.log(
      "🎉 Complete modular database seeding finished successfully with Prisma auto-generated UUIDs!",
    );
  } catch (error) {
    console.error("❌ Modular database seeding failed:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
