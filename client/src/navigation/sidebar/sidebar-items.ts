import {
  Boxes,
  Calendar,
  CheckSquare,
  Image as ImageIcon,
  Kanban,
  LayoutDashboard,
  Lock,
  type LucideIcon,
  MessageSquare,
  Package,
  ReceiptText,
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
    label: "Ringkasan & Aktivitas",
    items: [
      {
        id: "dashboard",
        title: "Dashboard Utama",
        url: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        id: "chat",
        title: "Pesan Chat",
        url: "/dashboard/chat",
        icon: MessageSquare,
      },
      {
        id: "calendar",
        title: "Jadwal Produksi",
        url: "/dashboard/calendar",
        icon: Calendar,
      },
      {
        id: "kanban",
        title: "Kanban Pengerjaan",
        url: "/dashboard/kanban",
        icon: Kanban,
      },
      {
        id: "tasks",
        title: "Daftar Tugas",
        url: "/dashboard/tasks",
        icon: CheckSquare,
      },
    ],
  },
  {
    id: 2,
    label: "Master Data Konveksi",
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
        id: "designs",
        title: "Upload & Preview Desain",
        url: "/dashboard/designs",
        icon: ImageIcon,
        permission: "design.view",
      },
      {
        id: "customers",
        title: "Data Pelanggan",
        url: "/dashboard/customers",
        icon: UserCheck,
        permission: "customer.view",
      },
      {
        id: "orders",
        title: "Pesanan Konveksi",
        url: "/dashboard/orders",
        icon: ShoppingBag,
        permission: "order.view",
      },
      {
        id: "invoice",
        title: "Faktur & Tagihan",
        url: "/dashboard/invoice",
        icon: ReceiptText,
        permission: "invoice.view",
      },
    ],
  },
  {
    id: 3,
    label: "Manajemen Sistem",
    items: [
      {
        id: "users",
        title: "Pengguna (Users)",
        url: "/dashboard/users",
        icon: Users,
        permission: "user.view",
      },
      {
        id: "roles",
        title: "Role & Permission",
        url: "/dashboard/roles",
        icon: Lock,
        permission: "role.view",
      },
    ],
  },
];
