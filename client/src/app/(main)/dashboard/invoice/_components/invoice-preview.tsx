"use client";

import { Button } from "@/components/ui/button";
import type { Invoice } from "@/types/entities/invoice.types";
import { Minimize2, Printer, ZoomIn, ZoomOut } from "lucide-react";
import * as React from "react";
import {
  INVOICE_PAPER_HEIGHT,
  INVOICE_PAPER_SCALE,
  INVOICE_PAPER_WIDTH,
  type InvoiceFormValues,
} from "./data";
import { InvoicePaper, type InvoiceTemplateType } from "./invoice-paper";
import { PrintInvoice } from "./print-invoice";
import { useVisibleCenterPosition } from "./use-visible-center-position";

function handlePrint() {
  window.print();
}

interface InvoicePreviewProps {
  invoice: Invoice | InvoiceFormValues;
  templateType?: InvoiceTemplateType;
}

export function InvoicePreview({
  invoice,
  templateType = "invoice",
}: InvoicePreviewProps) {
  const previewBodyRef = React.useRef<HTMLDivElement>(null);

  // Custom Zoom Scale Override State
  const [zoomMultiplier, setZoomMultiplier] = React.useState<number>(1);

  const paperLayout = useVisibleCenterPosition(previewBodyRef, {
    height: INVOICE_PAPER_HEIGHT,
    maxScale: INVOICE_PAPER_SCALE * zoomMultiplier,
    width: INVOICE_PAPER_WIDTH,
  });

  const effectiveScale =
    (paperLayout?.scale ?? INVOICE_PAPER_SCALE) * zoomMultiplier;
  const displayPercentage = Math.round(effectiveScale * 100);

  const handleZoomIn = () =>
    setZoomMultiplier((prev) => Math.min(prev + 0.15, 1.8));
  const handleZoomOut = () =>
    setZoomMultiplier((prev) => Math.max(prev - 0.15, 0.5));
  const handleResetZoom = () => setZoomMultiplier(1);

  return (
    <>
      <PrintInvoice invoice={invoice} templateType={templateType} />
      <div className="flex flex-col h-full min-h-150 rounded-2xl border bg-card shadow-sm overflow-hidden">
        {/* Preview Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 border-b bg-muted/30 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-sm text-foreground">
              Pratinjau Faktur
            </h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-primary border border-primary/20">
              {templateType === "invoice"
                ? "Standard"
                : templateType === "payment"
                  ? "Pembayaran"
                  : "Produksi"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-background border rounded-lg p-0.5 shadow-2xs">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 text-muted-foreground hover:text-foreground"
                onClick={handleZoomOut}
                title="Zoom Out"
              >
                <ZoomOut className="size-3.5" />
              </Button>

              <span className="font-mono text-[10px] font-semibold text-muted-foreground px-1 select-none">
                {displayPercentage}%
              </span>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 text-muted-foreground hover:text-foreground"
                onClick={handleZoomIn}
                title="Zoom In"
              >
                <ZoomIn className="size-3.5" />
              </Button>

              {zoomMultiplier !== 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6 text-muted-foreground hover:text-foreground border-l ml-0.5 rounded-none pl-1"
                  onClick={handleResetZoom}
                  title="Fit to Screen"
                >
                  <Minimize2 className="size-3" />
                </Button>
              )}
            </div>

            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handlePrint}
              className="h-8 text-xs font-semibold rounded-lg shadow-xs"
            >
              <Printer className="mr-1.5 size-3.5" />
              Cetak (Print)
            </Button>
          </div>
        </div>

        {/* Paper Container Viewport (Stretches to fill full column height) */}
        <div
          ref={previewBodyRef}
          className="@container/preview relative min-h-[500px] flex-1 bg-stone-200/70 p-4 dark:bg-stone-900/80 overflow-auto flex items-center justify-center"
        >
          {paperLayout === null ? (
            <div className="absolute inset-0 grid place-items-center text-muted-foreground text-xs font-medium">
              Memuat Pratinjau Lembar Faktur...
            </div>
          ) : null}

          <div
            style={{
              height: INVOICE_PAPER_HEIGHT * effectiveScale,
              width: INVOICE_PAPER_WIDTH * effectiveScale,
            }}
            className="relative transition-all duration-150 ease-out shadow-2xl rounded-lg overflow-hidden my-auto"
          >
            <div
              style={{ transform: `scale(${effectiveScale})` }}
              className="origin-top-left"
            >
              <InvoicePaper invoice={invoice} templateType={templateType} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
