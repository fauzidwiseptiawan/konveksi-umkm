"use client";

import { Box, Info, Layers, Palette, Plus, Table2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DesignHeaderProps {
  activeTab: "list" | "studio2d" | "preview3d";
  onTabChange: (tab: "list" | "studio2d" | "preview3d") => void;
  canCreate?: boolean;
  onCreate?: () => void;
}

export function DesignHeader({
  activeTab,
  onTabChange,
  canCreate,
  onCreate,
}: DesignHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Title & Mode Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-2xl text-foreground tracking-tight flex items-center gap-2">
            <Palette className="size-6 text-primary" />
            Studio Desain & Preview Mockup 2D / 3D
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola artwork sablon, atur tata letak 2D, dan visualisasikan mockup pakaian secara 3D WebGL real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-muted/60 p-1 border border-border/40">
            <Button
              variant={activeTab === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange("list")}
              className="gap-1.5 rounded-lg text-xs"
            >
              <Table2 className="size-3.5" /> Daftar Desain
            </Button>

            <Button
              variant={activeTab === "studio2d" ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange("studio2d")}
              className="gap-1.5 rounded-lg text-xs"
            >
              <Layers className="size-3.5" /> Studio 2D Canvas
            </Button>

            <Button
              variant={activeTab === "preview3d" ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange("preview3d")}
              className="gap-1.5 rounded-lg text-xs"
            >
              <Box className="size-3.5" /> 3D WebGL Preview
            </Button>
          </div>

          {canCreate && onCreate && (
            <Button
              onClick={onCreate}
              className="gap-2 rounded-xl shadow-xs text-xs"
            >
              <Plus className="size-4" />
              Buat Draft Desain
            </Button>
          )}
        </div>
      </div>

      {/* Info Callout Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-2xs">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              Panduan Mockup 2D & Renderer 3D Three.js
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Buat tata letak logo pada Studio 2D Canvas, lalu tekan &quot;Terapkan ke 3D&quot; untuk memetakan tekstur secara dinamik pada permukaan kaos 3D Three.js.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
