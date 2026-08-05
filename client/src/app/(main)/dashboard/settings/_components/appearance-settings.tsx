"use client";

import { usePreferencesStore } from "@/stores/preferences/preferences-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Moon, Palette, Sun, Monitor, Type, Layout } from "lucide-react";
import { THEME_PRESET_OPTIONS, type ThemePreset } from "@/lib/preferences/theme";

export function AppearanceSettings() {
  const values = usePreferencesStore((s) => s.values);
  const setPreference = usePreferencesStore((s) => s.setPreference);
  const resetPreferences = usePreferencesStore((s) => s.resetPreferences);

  const themeModes = [
    { key: "light", label: "Terang (Light)", icon: Sun },
    { key: "dark", label: "Gelap (Dark)", icon: Moon },
    { key: "system", label: "Sistem (Auto)", icon: Monitor },
  ] as const;

  const fontOptions = [
    { key: "geist", label: "Geist (Standard Modern)" },
    { key: "inter", label: "Inter (Clean UI)" },
    { key: "roboto", label: "Roboto (Classic)" },
    { key: "outfit", label: "Outfit (Trendy & Bold)" },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Mode Tema (Light/Dark/System) */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Sun className="size-5 text-primary" />
            Mode Tampilan (Theme Mode)
          </CardTitle>
          <CardDescription>
            Pilih kecerahan antarmuka aplikasi konveksi sesuai dengan preferensi kenyamanan mata Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeModes.map(({ key, label, icon: Icon }) => {
              const isSelected = values.theme_mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreference("theme_mode", key)}
                  className={`flex flex-col items-center justify-center gap-3 rounded-xl border p-4 transition-all hover:bg-accent/50 ${
                    isSelected
                      ? "border-primary bg-primary/5 text-primary ring-2 ring-primary/20 font-semibold"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  <Icon className="size-6" />
                  <span className="text-sm">{label}</span>
                  {isSelected && <Check className="size-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Color Preset Palettes */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Palette className="size-5 text-primary" />
            Preset Warna Aplikasi
          </CardTitle>
          <CardDescription>
            Skema warna aksen antarmuka (Tombol, Badge, Highlight).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {THEME_PRESET_OPTIONS.map((preset) => {
              const isSelected = values.theme_preset === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setPreference("theme_preset", preset.value as ThemePreset)}
                  className={`flex flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-all hover:border-primary/50 ${
                    isSelected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-sm font-medium capitalize">{preset.label}</span>
                    {isSelected && <Check className="size-4 text-primary" />}
                  </div>
                  <div className="flex gap-1.5 w-full">
                    <div className="h-4 flex-1 rounded-md bg-primary" />
                    <div className="h-4 flex-1 rounded-md bg-accent" />
                    <div className="h-4 flex-1 rounded-md bg-muted" />
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Font Family */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Type className="size-5 text-primary" />
            Gaya Tipografi (Font)
          </CardTitle>
          <CardDescription>
            Pilih font huruf antarmuka web untuk keterbacaan optimal.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fontOptions.map(({ key, label }) => {
              const isSelected = values.font === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreference("font", key as any)}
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

      {/* Content Layout Width */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Layout className="size-5 text-primary" />
            Lebar Konten (Content Layout)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <Button
              type="button"
              variant={values.content_layout === "centered" ? "default" : "outline"}
              onClick={() => setPreference("content_layout", "centered")}
              className="gap-2"
            >
              Terpusat (Centered)
            </Button>
            <Button
              type="button"
              variant={values.content_layout === "full-width" ? "default" : "outline"}
              onClick={() => setPreference("content_layout", "full-width")}
              className="gap-2"
            >
              Penuh (Full Width)
            </Button>
          </div>

          <Button type="button" variant="ghost" size="sm" onClick={resetPreferences} className="text-xs text-muted-foreground">
            Reset Ke Standar Default
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
