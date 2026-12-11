import {
  ArrowUpDown,
  BarChart3,
  Boxes,
  Calendar,
  CheckSquare,
  FileSpreadsheet,
  Image as ImageIcon,
  Kanban,
  LayoutDashboard,
  Lock,
  type LucideIcon,
  MessageSquare,
  Package,
  ReceiptText,
  Settings,
  ShoppingBag,
  UserCheck,
  Users,
} from "lucide-react";

export type NavBadge = "new" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
  permission?: string | string[];
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
  permission?: string | string[];
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Ringkasan & Operasional",
    items: [
      {
        id: "dashboard",
        title: "Dashboard Utama",
        url: "/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
      {
        id: "crm",
        title: "CRM & Pelanggan",
        url: "/dashboard/crm",
        icon: UserCheck,
        permission: "customer.view",
      },
      {
        id: "chat",
        title: "Pesan & Chat Internal",
        url: "/dashboard/chat",
        icon: MessageSquare,
        permission: "chat.view",
      },
      {
        id: "calendar",
        title: "Jadwal & Kalender Produksi",
        url: "/dashboard/calendar",
        icon: Calendar,
        permission: "calendar.view",
      },
      {
        id: "kanban",
        title: "Kanban Pengerjaan",
        url: "/dashboard/kanban",
        icon: Kanban,
        permission: "kanban.view",
      },
      {
        id: "reports",
        title: "Laporan & Analitik",
        url: "/dashboard/reports",
        icon: BarChart3,
        permission: ["report.view-executive", "report.view-operational", "report.view-sales"],
      },
    ],
  },
  {
    id: 2,
    label: "Produksi & Inventaris",
    items: [
      {
        id: "products",
        title: "Katalog Produk",
        url: "/dashboard/products",
        icon: Package,
        permission: "product.view",
      },
      {
        id: "raw-materials",
        title: "Bahan Baku & Stok",
        url: "/dashboard/raw-materials",
        icon: Boxes,
        permission: "raw-material.view",
      },
      {
        id: "stock-movements",
        title: "Mutasi & Histori Stok",
        url: "/dashboard/stock-movements",
        icon: ArrowUpDown,
        permission: "stock-movement.view",
      },
      {
        id: "designs",
        title: "Desain & Mockup",
        url: "/dashboard/designs",
        icon: ImageIcon,
        permission: "design.view",
      },
      {
        id: "production-logs",
        title: "Log & Tahap Produksi",
        url: "/dashboard/production-logs",
        icon: FileSpreadsheet,
        permission: "production-log.view",
      },
      {
        id: "invoice",
        title: "Faktur & Keuangan",
        url: "/dashboard/invoice",
        icon: ReceiptText,
        permission: "invoice.view",
      },
    ],
  },
  {
    id: 3,
    label: "Pengaturan Sistem",
    items: [
      {
        id: "settings",
        title: "Pengaturan Website",
        url: "/dashboard/settings",
        icon: Settings,
        permission: "setting.view",
      },
      {
        id: "users",
        title: "Manajemen Pengguna",
        url: "/dashboard/users",
        icon: Users,
        permission: "user.view",
      },
      {
        id: "roles",
        title: "Peran & Hak Akses",
        url: "/dashboard/roles",
        icon: Lock,
        permission: "role.view",
      },
    ],
  },
];
