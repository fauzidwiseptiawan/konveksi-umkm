export const PERMISSIONS = {
  // Auth & User Management
  USER: {
    VIEW: "user.view",
    MANAGE: "user.manage",
  },

  // Role Management
  ROLE: {
    VIEW: "role.view",
    CREATE: "role.create",
    UPDATE: "role.update",
    DELETE: "role.delete",
    ASSIGN: "role.assign",
  },

  // Permission Management
  PERMISSION: {
    VIEW: "permission.view",
  },

  // Customer Management
  CUSTOMER: {
    VIEW: "customer.view",
    CREATE: "customer.create",
    UPDATE: "customer.update",
    DELETE: "customer.delete",
  },

  // Raw Material Management (Barang Baku)
  RAW_MATERIAL: {
    VIEW: "raw-material.view",
    CREATE: "raw-material.create",
    UPDATE: "raw-material.update",
    DELETE: "raw-material.delete",
    ADJUST_STOCK: "raw-material.adjust-stock",
  },

  // Product Management (Barang Jual)
  PRODUCT: {
    VIEW: "product.view",
    CREATE: "product.create",
    UPDATE: "product.update",
    DELETE: "product.delete",
    MANAGE_MATERIALS: "product.manage-materials",
  },

  // Order Management
  ORDER: {
    VIEW: "order.view",
    CREATE: "order.create",
    UPDATE: "order.update",
    DELETE: "order.delete",
    CHANGE_STATUS: "order.change-status",
  },

  // Invoice Management (Faktur)
  INVOICE: {
    VIEW: "invoice.view",
    CREATE: "invoice.create",
    MARK_PAID: "invoice.mark-paid",
    CANCEL: "invoice.cancel",
  },

  // Design & Approval Management
  DESIGN: {
    VIEW: "design.view",
    CREATE: "design.create",
    UPDATE: "design.update",
    DELETE: "design.delete",
    UPLOAD_REVISION: "design.upload-revision",
    CHANGE_STATUS: "design.change-status",
  },

  // Production Log Management (Log Produksi)
  PRODUCTION_LOG: {
    VIEW: "production-log.view",
    UPDATE: "production-log.update",
  },

  // Stock Movement Management (Pergerakan Stok)
  STOCK_MOVEMENT: {
    VIEW: "stock-movement.view",
    CREATE: "stock-movement.create",
  },

  // Payment Management (DP & Pembayaran)
  PAYMENT: {
    VIEW: "payment.view",
    CREATE: "payment.create",
    DELETE: "payment.delete",
  },

  // Reporting & Analytics
  REPORT: {
    VIEW_EXECUTIVE: "report.view-executive",
    VIEW_OPERATIONAL: "report.view-operational",
    VIEW_SALES: "report.view-sales",
  },

  // System Settings Management
  SETTING: {
    VIEW: "setting.view",
    UPDATE: "setting.update",
  },

  // Dashboard Utama
  DASHBOARD: {
    VIEW: "dashboard.view",
    CREATE: "dashboard.create",
    UPDATE: "dashboard.update",
  },

  // Pesan & Chat Real-time Staf CS ↔ Pelanggan
  CHAT: {
    VIEW: "chat.view",
    CREATE: "chat.create",
    UPDATE: "chat.update",
    HANDLE: "chat.handle",
    VIEW_ALL: "chat.view_all",
    REASSIGN: "chat.reassign",
    CLOSE: "chat.close",
    FORWARD: "chat.forward",
  },

  // Jadwal & Kalender Produksi
  CALENDAR: {
    VIEW: "calendar.view",
    CREATE: "calendar.create",
    UPDATE: "calendar.update",
  },

  // Kanban Pengerjaan
  KANBAN: {
    VIEW: "kanban.view",
    CREATE: "kanban.create",
    UPDATE: "kanban.update",
  },
} as const;

export function getAllPermissions(): string[] {
  const result: string[] = [];
  for (const module of Object.values(PERMISSIONS)) {
    for (const action of Object.values(module)) {
      result.push(action);
    }
  }
  return result;
}
