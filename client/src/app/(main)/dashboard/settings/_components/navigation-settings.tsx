"use client";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PanelLeft, Navigation, ShieldCheck, Check } from "lucide-react";

export function NavigationSettings() {
  const values = usePreferencesStore((s) => s.values);
  const setPreference = usePreferencesStore((s) => s.setPreference);

  const sidebarVariants = [
    { key: "sidebar", label: "Sidebar Standar", desc: "Sidebar klasik di sisi kiri aplikasi" },
    { key: "floating", label: "Sidebar Floating", desc: "Sidebar melayang dengan efek shadow modern" },
    { key: "inset", label: "Sidebar Inset", desc: "Sidebar menyatu di dalam bingkai konten" },
  ] as const;

  const sidebarCollapsibles = [
    { key: "icon", label: "Ikon Saja (Mini)", desc: "Mengecil menjadi ikon saatsci-collapsed" },
    { key: "offcanvas", label: "Offcanvas (Drawer)", desc: "Tersembunyi sepenuhnya dan muncul saat ditoggle" },
    { key: "none", label: "Tidak Dapat Mengecil", desc: "Sidebar selalu tampil dengan lebar penuh" },
  ] as const;

  const navbarStyles = [
    { key: "sticky", label: "Sticky Nav (Menempel saat Scroll)" },
    { key: "static", label: "Static Nav (Tetap di Atas)" },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Sidebar Variant */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <PanelLeft className="size-5 text-primary" />
            Varian Tampilan Sidebar Navigasi
          </CardTitle>
          <CardDescription>
            Pilih bentuk visual menu navigasi utama di sisi kiri.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sidebarVariants.map(({ key, label, desc }) => {
              const isSelected = values.sidebar_variant === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreference("sidebar_variant", key as any)}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all hover:border-primary/50 ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-semibold">{label}</span>
                    {isSelected && <Check className="size-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sidebar Collapsible Mode */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <PanelLeft className="size-5 text-primary" />
            Mode Collapse Sidebar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sidebarCollapsibles.map(({ key, label, desc }) => {
              const isSelected = values.sidebar_collapsible === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreference("sidebar_collapsible", key as any)}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-all hover:border-primary/50 ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-semibold">{label}</span>
                    {isSelected && <Check className="size-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Navbar Style */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Navigation className="size-5 text-primary" />
            Gaya Bilah Atas (Navbar Style)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {navbarStyles.map(({ key, label }) => {
              const isSelected = values.navbar_style === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreference("navbar_style", key as any)}
                  className={`flex items-center justify-between rounded-xl border p-4 transition-all hover:border-primary/50 ${
                    isSelected
                      ? "border-primary bg-primary/5 text-primary ring-2 ring-primary/20 font-medium"
                      : "border-border text-foreground"
                  }`}
                >
                  <span className="text-sm">{label}</span>
                  {isSelected && <Check className="size-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
