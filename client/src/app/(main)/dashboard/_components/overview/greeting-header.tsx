"use client";

import { useAuthStore } from "@/stores/auth.store";

export function GreetingHeader() {
  const user = useAuthStore((s) => s.user);
  const name = user?.name || "Mitra Konveksi";

  const hour = new Date().getHours();
  let timeGreeting = "Selamat pagi";
  if (hour >= 12 && hour < 15) timeGreeting = "Selamat siang";
  else if (hour >= 15 && hour < 18) timeGreeting = "Selamat sore";
  else if (hour >= 18 || hour < 5) timeGreeting = "Selamat malam";

  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-semibold text-3xl text-foreground leading-none tracking-tight">
        {timeGreeting}, {name}! 👋
      </h1>
      <p className="text-muted-foreground text-sm leading-normal">
        Selamat datang di Dashboard Konveksi Maju Prima. Mari pantau pesanan, produksi, dan katalog produk hari ini.
      </p>
    </div>
  );
}
