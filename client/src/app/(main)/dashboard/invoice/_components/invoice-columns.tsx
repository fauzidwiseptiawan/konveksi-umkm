"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { format, isPast, isToday } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { CalendarDays, AlertTriangle, CheckCircle2, Clock, XCircle, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { Invoice } from "@/types/entities/invoice.types";
import { InvoiceActions } from "./invoice-actions";

import Link from "next/link";

interface UseInvoiceColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
  canMarkPaid?: boolean;
  canCancel?: boolean;
  onPreview?: (invoice: Invoice) => void;
  onMarkPaid?: (invoice: Invoice) => void;
  onRecordPayment?: (invoice: Invoice) => void;
  onCancel?: (invoice: Invoice) => void;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function useInvoiceColumns({
  sort,
  order,
  onSortOrder,
  canMarkPaid,
  canCancel,
  onPreview,
  onMarkPaid,
  onRecordPayment,
  onCancel,
}: UseInvoiceColumnsOptions): ColumnDef<Invoice>[] {
  return useMemo<ColumnDef<Invoice>[]>(
    () => [
      {
        accessorKey: "invoiceNumber",
        header: () => (
          <DataTableColumnHeader
            title="No. Faktur"
            sortKey="invoiceNumber"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => (
          <Link
            href={`/dashboard/invoice/${row.original.id}`}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <FileText className="size-4 text-primary shrink-0 group-hover:scale-110 transition-transform" />
            <span className="font-semibold font-mono text-[11px] text-primary group-hover:underline">
              {row.original.invoiceNumber}
            </span>
          </Link>
        ),
      },
      {
        id: "customer",
        header: "Pelanggan & Order",
        cell: ({ row }) => {
          const inv = row.original;
          const orderNum = inv.order?.orderNumber ?? "-";
          const customerName = inv.order?.customer?.name ?? "-";
          return (
            <div className="flex flex-col py-1">
              <span className="font-semibold text-xs text-foreground">
                {customerName}
              </span>
              <span className="text-[10px] text-muted-foreground font-mono">
                Order: {orderNum}
              </span>
            </div>
          );
        },
      },
      {
        id: "totalAmount",
        header: "Nilai Total",
        cell: ({ row }) => {
          const total = Number(row.original.order?.totalAmount ?? 0);
          return <span className="font-bold text-xs tabular-nums text-foreground">{formatRupiah(total)}</span>;
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          if (status === "PAID") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px]"
              >
                <CheckCircle2 className="size-3" />
                Lunas
              </Badge>
            );
          }
          if (status === "PARTIAL_PAID") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px]"
              >
                <Clock className="size-3" />
                Sebagian
              </Badge>
            );
          }
          if (status === "CANCELLED") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-destructive/30 bg-destructive/10 text-destructive text-[10px]"
              >
                <XCircle className="size-3" />
                Batal
              </Badge>
            );
          }

          // Check if unpaid and overdue
          const isOverdue =
            row.original.dueAt &&
            isPast(new Date(row.original.dueAt)) &&
            !isToday(new Date(row.original.dueAt));

          if (isOverdue) {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-[10px]"
              >
                <AlertTriangle className="size-3" />
                Jatuh Tempo
              </Badge>
            );
          }

          return (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px]"
            >
              <Clock className="size-3" />
              Belum Bayar
            </Badge>
          );
        },
      },
      {
        accessorKey: "dueAt",
        header: () => (
          <DataTableColumnHeader
            title="Jatuh Tempo"
            sortKey="dueAt"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const date = row.original.dueAt;
          if (!date) return <span className="text-muted-foreground">-</span>;
          return (
            <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              <CalendarDays className="size-3" />
              {format(new Date(date), "dd MMM yyyy", { locale: localeID })}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <InvoiceActions
            invoice={row.original}
            canMarkPaid={canMarkPaid}
            canCancel={canCancel}
            onPreview={onPreview}
            onMarkPaid={onMarkPaid}
            onRecordPayment={onRecordPayment}
            onCancel={onCancel}
          />
        ),
      },
    ],
    [sort, order, onSortOrder, canMarkPaid, canCancel, onPreview, onMarkPaid, onRecordPayment, onCancel]
  );
}
