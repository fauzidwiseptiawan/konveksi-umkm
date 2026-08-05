"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, Building2, Palette, PanelLeft } from "lucide-react";
import { AppearanceSettings } from "./_components/appearance-settings";
import { CompanySettingsForm } from "./_components/company-settings-form";
import { NavigationSettings } from "./_components/navigation-settings";
import { SystemDiagnostics } from "./_components/system-diagnostics";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Pengaturan Website & Sistem
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola identitas resmi konveksi, rekening bank, tampilan tema visual,
          dan konfigurasi navigasi aplikasi.
        </p>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="company" className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 max-w-2xl">
          <TabsTrigger value="company" className="gap-2">
            <Building2 className="size-4" />
            Identitas Konveksi
          </TabsTrigger>

          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="size-4" />
            Tampilan & Tema
          </TabsTrigger>

          <TabsTrigger value="navigation" className="gap-2">
            <PanelLeft className="size-4" />
            Navigasi & Sidebar
          </TabsTrigger>

          <TabsTrigger value="diagnostics" className="gap-2">
            <Activity className="size-4" />
            Diagnostik Sistem
          </TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="space-y-4">
          <CompanySettingsForm />
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4">
          <AppearanceSettings />
        </TabsContent>

        <TabsContent value="navigation" className="space-y-4">
          <NavigationSettings />
        </TabsContent>

        <TabsContent value="diagnostics" className="space-y-4">
          <SystemDiagnostics />
        </TabsContent>
      </Tabs>
    </div>
  );
}
