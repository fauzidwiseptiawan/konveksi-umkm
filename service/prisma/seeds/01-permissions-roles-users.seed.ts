import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";

const INITIAL_PERMISSIONS = [
  // User permissions
  { name: "View Users", code: "user.view", module: "user", action: "view" },
  {
    name: "Manage Users",
    code: "user.manage",
    module: "user",
    action: "manage",
  },

  // Role permissions
  { name: "View Roles", code: "role.view", module: "role", action: "view" },
  {
    name: "Create Role",
    code: "role.create",
    module: "role",
    action: "create",
  },
  {
    name: "Update Role",
    code: "role.update",
    module: "role",
    action: "update",
  },
  {
    name: "Delete Role",
    code: "role.delete",
    module: "role",
    action: "delete",
  },
  {
    name: "Assign Role",
    code: "role.assign",
    module: "role",
    action: "assign",
  },

  // Permission permissions
  {
    name: "View Permissions",
    code: "permission.view",
    module: "permission",
    action: "view",
  },

  // Customer permissions
  {
    name: "View Customers",
    code: "customer.view",
    module: "customer",
    action: "view",
  },
  {
    name: "Create Customer",
    code: "customer.create",
    module: "customer",
    action: "create",
  },
  {
    name: "Update Customer",
    code: "customer.update",
    module: "customer",
    action: "update",
  },
  {
    name: "Delete Customer",
    code: "customer.delete",
    module: "customer",
    action: "delete",
  },

  // Raw Material permissions
  {
    name: "View Raw Materials",
    code: "raw-material.view",
    module: "raw-material",
    action: "view",
  },
  {
    name: "Create Raw Material",
    code: "raw-material.create",
    module: "raw-material",
    action: "create",
  },
  {
    name: "Update Raw Material",
    code: "raw-material.update",
    module: "raw-material",
    action: "update",
  },
  {
    name: "Delete Raw Material",
    code: "raw-material.delete",
    module: "raw-material",
    action: "delete",
  },
  {
    name: "Adjust Raw Material Stock",
    code: "raw-material.adjust-stock",
    module: "raw-material",
    action: "adjust-stock",
  },

  // Product permissions
  {
    name: "View Products",
    code: "product.view",
    module: "product",
    action: "view",
  },
  {
    name: "Create Product",
    code: "product.create",
    module: "product",
    action: "create",
  },
  {
    name: "Update Product",
    code: "product.update",
    module: "product",
    action: "update",
  },
  {
    name: "Delete Product",
    code: "product.delete",
    module: "product",
    action: "delete",
  },
  {
    name: "Manage Product Materials",
    code: "product.manage-materials",
    module: "product",
    action: "manage-materials",
  },

  // Order permissions
  { name: "View Orders", code: "order.view", module: "order", action: "view" },
  {
    name: "Create Order",
    code: "order.create",
    module: "order",
    action: "create",
  },
  {
    name: "Update Order",
    code: "order.update",
    module: "order",
    action: "update",
  },
  {
    name: "Delete Order",
    code: "order.delete",
    module: "order",
    action: "delete",
  },
  {
    name: "Change Order Status",
    code: "order.change-status",
    module: "order",
    action: "change-status",
  },

  // Invoice permissions
  {
    name: "View Invoices",
    code: "invoice.view",
    module: "invoice",
    action: "view",
  },
  {
    name: "Create Invoice",
    code: "invoice.create",
    module: "invoice",
    action: "create",
  },
  {
    name: "Mark Invoice Paid",
    code: "invoice.mark-paid",
    module: "invoice",
    action: "mark-paid",
  },
  {
    name: "Cancel Invoice",
    code: "invoice.cancel",
    module: "invoice",
    action: "cancel",
  },

  // Design permissions
  {
    name: "View Designs",
    code: "design.view",
    module: "design",
    action: "view",
  },
  {
    name: "Create Design",
    code: "design.create",
    module: "design",
    action: "create",
  },
  {
    name: "Update Design",
    code: "design.update",
    module: "design",
    action: "update",
  },
  {
    name: "Delete Design",
    code: "design.delete",
    module: "design",
    action: "delete",
  },
  {
    name: "Upload Design Revision",
    code: "design.upload-revision",
    module: "design",
    action: "upload-revision",
  },
  {
    name: "Change Design Status",
    code: "design.change-status",
    module: "design",
    action: "change-status",
  },

  // Production Log permissions
  {
    name: "View Production Logs",
    code: "production-log.view",
    module: "production-log",
    action: "view",
  },
  {
    name: "Update Production Log",
    code: "production-log.update",
    module: "production-log",
    action: "update",
  },

  // Stock Movement permissions
  {
    name: "View Stock Movements",
    code: "stock-movement.view",
    module: "stock-movement",
    action: "view",
  },
  {
    name: "Create Stock Movement",
    code: "stock-movement.create",
    module: "stock-movement",
    action: "create",
  },

  // Payment permissions
  {
    name: "View Payments",
    code: "payment.view",
    module: "payment",
    action: "view",
  },
  {
    name: "Create Payment",
    code: "payment.create",
    module: "payment",
    action: "create",
  },
  {
    name: "Delete Payment",
    code: "payment.delete",
    module: "payment",
    action: "delete",
  },

  // Report permissions
  {
    name: "View Executive Reports",
    code: "report.view-executive",
    module: "report",
    action: "view-executive",
  },
  {
    name: "View Operational Reports",
    code: "report.view-operational",
    module: "report",
    action: "view-operational",
  },
  {
    name: "View Sales Reports",
    code: "report.view-sales",
    module: "report",
    action: "view-sales",
  },

  // Setting permissions
  {
    name: "View System Settings",
    code: "setting.view",
    module: "setting",
    action: "view",
  },
  {
    name: "Update System Settings",
    code: "setting.update",
    module: "setting",
    action: "update",
  },

  // Dashboard permissions
  {
    name: "View Dashboard",
    code: "dashboard.view",
    module: "dashboard",
    action: "view",
  },
  {
    name: "Create Dashboard Widget",
    code: "dashboard.create",
    module: "dashboard",
    action: "create",
  },
  {
    name: "Update Dashboard Settings",
    code: "dashboard.update",
    module: "dashboard",
    action: "update",
  },

  // Chat permissions
  {
    name: "View Internal Chat",
    code: "chat.view",
    module: "chat",
    action: "view",
  },
  {
    name: "Create Chat Message",
    code: "chat.create",
    module: "chat",
    action: "create",
  },
  {
    name: "Update Chat Message",
    code: "chat.update",
    module: "chat",
    action: "update",
  },
  {
    name: "Handle Customer Chat",
    code: "chat.handle",
    module: "chat",
    action: "handle",
  },
  {
    name: "View All Customer Chats",
    code: "chat.view_all",
    module: "chat",
    action: "view_all",
  },
  {
    name: "Reassign Customer Chat",
    code: "chat.reassign",
    module: "chat",
    action: "reassign",
  },
  {
    name: "Close Customer Chat",
    code: "chat.close",
    module: "chat",
    action: "close",
  },
  {
    name: "Forward Chat Context",
    code: "chat.forward",
    module: "chat",
    action: "forward",
  },

  // Calendar permissions
  {
    name: "View Production Calendar",
    code: "calendar.view",
    module: "calendar",
    action: "view",
  },
  {
    name: "Create Calendar Schedule",
    code: "calendar.create",
    module: "calendar",
    action: "create",
  },
  {
    name: "Update Calendar Schedule",
    code: "calendar.update",
    module: "calendar",
    action: "update",
  },

  // Kanban permissions
  {
    name: "View Kanban Board",
    code: "kanban.view",
    module: "kanban",
    action: "view",
  },
  {
    name: "Create Kanban Card",
    code: "kanban.create",
    module: "kanban",
    action: "create",
  },
  {
    name: "Update Kanban Card",
    code: "kanban.update",
    module: "kanban",
    action: "update",
  },
];

export async function seedPermissionsRolesUsers(prisma: PrismaClient) {
  console.log("🔒 [Level 1] Seeding Permissions & Roles & Users...");

  // 1. Seed Permissions
  const createdPermissions = [];
  for (const perm of INITIAL_PERMISSIONS) {
    const permission = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, module: perm.module, action: perm.action },
      create: perm,
    });
    createdPermissions.push(permission);
  }

  // 2. Seed Admin Role
  const adminRole = await prisma.role.upsert({
    where: { code: "admin" },
    update: {
      name: "Super Admin",
      description: "Super Administrator dengan akses penuh sistem",
      permissions: { set: createdPermissions.map((p) => ({ id: p.id })) },
    },
    create: {
      name: "Super Admin",
      code: "admin",
      description: "Super Administrator dengan akses penuh sistem",
      permissions: { connect: createdPermissions.map((p) => ({ id: p.id })) },
    },
  });

  // 3. Seed Staff Role
  const staffPermCodes = [
    "dashboard.view",
    "dashboard.create",
    "dashboard.update",
    "chat.view",
    "chat.create",
    "chat.update",
    "calendar.view",
    "calendar.create",
    "calendar.update",
    "kanban.view",
    "kanban.create",
    "kanban.update",
    "customer.view",
    "customer.create",
    "customer.update",
    "raw-material.view",
    "raw-material.adjust-stock",
    "product.view",
    "product.manage-materials",
    "order.view",
    "order.create",
    "order.update",
    "order.change-status",
    "invoice.view",
    "invoice.mark-paid",
    // Design & Production (staf bisa akses)
    "design.view",
    "design.create",
    "design.upload-revision",
    "design.change-status",
    "production-log.view",
    "production-log.update",
    "stock-movement.view",
    "stock-movement.create",
    "payment.view",
    "payment.create",
  ];
  const staffPermissions = createdPermissions.filter((p) =>
    staffPermCodes.includes(p.code),
  );

  const staffRole = await prisma.role.upsert({
    where: { code: "staff" },
    update: {
      name: "Staff Konveksi",
      description: "Staf operasional konveksi (order, stok, faktur)",
      permissions: { set: staffPermissions.map((p) => ({ id: p.id })) },
    },
    create: {
      name: "Staff Konveksi",
      code: "staff",
      description: "Staf operasional konveksi (order, stok, faktur)",
      permissions: { connect: staffPermissions.map((p) => ({ id: p.id })) },
    },
  });

  // 4. Seed Users
  const passwordHash = await argon2.hash("admin123");

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {
      name: "Super Admin Konveksi",
      passwordHash,
      emailVerifiedAt: new Date(),
      isActive: true,
      roles: { set: [{ id: adminRole.id }] },
    },
    create: {
      name: "Super Admin Konveksi",
      email: "admin@example.com",
      passwordHash,
      emailVerifiedAt: new Date(),
      isActive: true,
      roles: { connect: [{ id: adminRole.id }] },
    },
  });

  const staffUser = await prisma.user.upsert({
    where: { email: "staff@example.com" },
    update: {
      name: "Ahmad Staff Produksi",
      passwordHash,
      emailVerifiedAt: new Date(),
      isActive: true,
      roles: { set: [{ id: staffRole.id }] },
    },
    create: {
      name: "Ahmad Staff Produksi",
      email: "staff@example.com",
      passwordHash,
      emailVerifiedAt: new Date(),
      isActive: true,
      roles: { connect: [{ id: staffRole.id }] },
    },
  });

  console.log(
    `  ✅ ${INITIAL_PERMISSIONS.length} Permissions, 2 Roles, 2 Users seeded (Auto Prisma UUIDs).\n`,
  );
  return { adminRole, staffRole, adminUser, staffUser };
}
