"use client";

import {
  BanknoteIcon,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  Printer,
  XCircle,
} from "lucide-react";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Invoice } from "@/types/entities/invoice.types";

interface InvoiceActionsProps {
  invoice: Invoice;
  canMarkPaid?: boolean;
  canCancel?: boolean;
  onPreview?: (invoice: Invoice) => void;
  onMarkPaid?: (invoice: Invoice) => void;
  onRecordPayment?: (invoice: Invoice) => void;
  onCancel?: (invoice: Invoice) => void;
}

export function InvoiceActions({
  invoice,
  canMarkPaid = true,
  canCancel = true,
  onPreview,
  onMarkPaid,
  onRecordPayment,
  onCancel,
}: InvoiceActionsProps) {
  const isActionable = invoice.status !== "PAID" && invoice.status !== "CANCELLED";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-7">
          <MoreHorizontal className="size-4" />
          <span className="sr-only">Buka menu aksi</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs">
          Aksi Faktur
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href={`/dashboard/invoice/${invoice.id}`} className="cursor-pointer">
            <Eye className="mr-2 size-3.5 text-primary" />
            Lihat / Cetak Faktur
          </Link>
        </DropdownMenuItem>

        {isActionable && (
          <>
            <DropdownMenuSeparator />

            {canMarkPaid && (
              <DropdownMenuItem onClick={() => onMarkPaid?.(invoice)}>
                <CheckCircle2 className="mr-2 size-3.5 text-emerald-500" />
                Tandai Lunas
              </DropdownMenuItem>
            )}

            <DropdownMenuItem onClick={() => onRecordPayment?.(invoice)}>
              <BanknoteIcon className="mr-2 size-3.5 text-blue-500" />
              Catat Pembayaran
            </DropdownMenuItem>

            {canCancel && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onCancel?.(invoice)}
                  className="text-destructive focus:text-destructive"
                >
                  <XCircle className="mr-2 size-3.5" />
                  Batalkan Faktur
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
