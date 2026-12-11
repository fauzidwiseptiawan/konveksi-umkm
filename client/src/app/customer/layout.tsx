"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { LayoutDashboard, Package, MessageSquare, User, LogOut, Menu, X, Shirt, Bell, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";

const CUSTOMER_NAV_ITEMS = [
  {
    title: "Dashboard Utama",
    href: "/customer",
    icon: LayoutDashboard,
  },
  {
    title: "Pesanan Saya",
    href: "/customer/orders",
    icon: Package,
  },
  {
    title: "Chat Live CS",
    href: "/customer/chat",
    icon: MessageSquare,
  },
  {
    title: "Profil Saya",
    href: "/customer/profile",
    icon: User,
  },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, accessToken, isHydrated, logout } = useCustomerAuthStore();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Check auth bypass / public pages like login/register/designs review
  const isBypassPage =
    pathname.includes("/customer/login") ||
    pathname.includes("/customer/register") ||
    pathname.includes("/customer/designs");

  useEffect(() => {
    if (isHydrated && !isBypassPage && !accessToken) {
      router.push("/customer/login");
    }
  }, [isHydrated, isBypassPage, accessToken, router]);

  if (isBypassPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push("/customer/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50/50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card/60 backdrop-blur-md sticky top-0 h-screen z-30">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-6 border-b border-border">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20">
            <Shirt className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm leading-tight tracking-tight">Portal Pelanggan</span>
            <span className="text-[11px] text-muted-foreground">Konveksi Jaya</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {item.title}
              </Link>
            );
          })}
        </nav>

        {/* Customer User Footer */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between p-2 rounded-lg bg-muted/40 border border-border/50">
            <div className="flex items-center gap-3 overflow-hidden">
              <Avatar className="size-8">
                <AvatarImage src={customer?.photoUrl || ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {customer?.name ? customer.name.substring(0, 2).toUpperCase() : "PL"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-semibold truncate">{customer?.name || "Pelanggan"}</span>
                <span className="text-[10px] text-muted-foreground truncate">
                  {customer?.email || "pelanggan@example.com"}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={handleLogout}
              title="Keluar"
              className="text-muted-foreground hover:text-destructive shrink-0"
            >
              <LogOut className="size-3.5" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-border bg-card/60 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="lg:hidden">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <div className="flex h-16 items-center gap-3 px-6 border-b border-border">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                    <Shirt className="size-5" />
                  </div>
                  <span className="font-bold text-sm">Portal Pelanggan</span>
                </div>
                <nav className="p-4 space-y-1.5">
                  {CUSTOMER_NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" />
                        {item.title}
                      </Link>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>

            <h1 className="text-base sm:text-lg font-bold tracking-tight">
              {CUSTOMER_NAV_ITEMS.find((item) => item.href === pathname)?.title || "Dashboard Pelanggan"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon-sm" className="relative">
              <Bell className="size-4" />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary" />
            </Button>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative size-8 rounded-full">
                  <Avatar className="size-8">
                    <AvatarImage src={customer?.photoUrl || ""} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                      {customer?.name ? customer.name.substring(0, 2).toUpperCase() : "PL"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{customer?.name || "Pelanggan"}</p>
                    <p className="text-xs text-muted-foreground leading-none">{customer?.email || ""}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/customer/profile">
                    <User className="mr-2 size-4" /> Profil Saya
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/customer/orders">
                    <Package className="mr-2 size-4" /> Pesanan Saya
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 size-4" /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">{children}</main>
      </div>
    </div>
  );
}
