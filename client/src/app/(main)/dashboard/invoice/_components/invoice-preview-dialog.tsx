"use client";

import { useState } from "react";
import { Printer, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInvoice } from "@/hooks/queries/use-invoice-queries";
import type { Invoice } from "@/types/entities/invoice.types";
import { InvoicePaper, type InvoiceTemplateType } from "./invoice-paper";
import { PrintInvoice } from "./print-invoice";

interface InvoicePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
}

export function InvoicePreviewDialog({ open, onOpenChange, invoice }: InvoicePreviewDialogProps) {
  const [templateType, setTemplateType] = useState<InvoiceTemplateType>("invoice");
  const { data: fullInvoiceData, isLoading } = useInvoice(invoice?.id ?? "");
  const activeInvoice = fullInvoiceData || invoice;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto p-6 rounded-2xl">
        <DialogHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <FileText className="size-5 text-primary" />
            Pratinjau Faktur #{activeInvoice?.invoiceNumber || ""}
          </DialogTitle>

          <div className="flex items-center gap-3">
            <Tabs
              value={templateType}
              onValueChange={(v) => setTemplateType(v as InvoiceTemplateType)}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full grid-cols-3 sm:w-auto">
                <TabsTrigger value="invoice" className="text-xs">
                  Standard
                </TabsTrigger>
                <TabsTrigger value="payment" className="text-xs">
                  Pembayaran
                </TabsTrigger>
                <TabsTrigger value="business" className="text-xs">
                  Produksi
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Button type="button" variant="default" size="sm" onClick={handlePrint}>
              <Printer className="mr-1.5 size-4" />
              Cetak (Print)
            </Button>
          </div>
        </DialogHeader>

        {activeInvoice ? (
          <div className="flex flex-col items-center justify-center py-4 bg-stone-200/50 dark:bg-stone-950/50 rounded-xl overflow-x-auto">
            <PrintInvoice invoice={activeInvoice} templateType={templateType} />
            <div className="shadow-2xl rounded-lg overflow-hidden border">
              <InvoicePaper invoice={activeInvoice} templateType={templateType} />
            </div>
          </div>
        ) : isLoading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Memuat detail faktur...
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
