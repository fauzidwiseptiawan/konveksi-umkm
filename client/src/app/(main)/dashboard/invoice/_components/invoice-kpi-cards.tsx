"use client";

import * as React from "react";
import { format, isPast, isToday } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  AlertCircle,
  BanknoteIcon,
  CheckCircle2,
  Clock,
  ReceiptText,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { Invoice } from "@/types/entities/invoice.types";

interface InvoiceKpiCardsProps {
  invoices: Invoice[];
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function InvoiceKpiCards({ invoices }: InvoiceKpiCardsProps) {
  const stats = React.useMemo(() => {
    let totalPiutang = 0;
    let totalLunas = 0;
    let countOverdue = 0;
    let totalOverdue = 0;

    invoices.forEach((inv) => {
      const amount = Number(inv.order?.totalAmount ?? 0);

      if (inv.status === "UNPAID" || inv.status === "PARTIAL_PAID") {
        totalPiutang += amount;
        if (inv.dueAt && isPast(new Date(inv.dueAt)) && !isToday(new Date(inv.dueAt))) {
          countOverdue++;
          totalOverdue += amount;
        }
      }

      if (inv.status === "PAID") {
        totalLunas += amount;
      }
    });

    return {
      totalFaktur: invoices.length,
      totalPiutang,
      totalLunas,
      countOverdue,
      totalOverdue,
    };
  }, [invoices]);

  const cards = [
    {
      label: "Total Faktur",
      value: stats.totalFaktur.toString(),
      sub: "Faktur terdaftar",
      icon: ReceiptText,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Total Piutang",
      value: formatRupiah(stats.totalPiutang),
      sub: "Belum terbayar",
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Sudah Lunas",
      value: formatRupiah(stats.totalLunas),
      sub: "Pembayaran selesai",
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Jatuh Tempo",
      value: stats.countOverdue.toString(),
      sub: formatRupiah(stats.totalOverdue),
      icon: AlertCircle,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <Card key={c.label} className="shadow-none">
          <CardContent className="flex items-center gap-4 p-4">
            <div
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${c.bg}`}
            >
              <c.icon className={`size-5 ${c.color}`} />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {c.label}
              </span>
              <span className={`text-xl font-bold tabular-nums leading-tight ${c.color}`}>
                {c.value}
              </span>
              <span className="text-[11px] text-muted-foreground">{c.sub}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
