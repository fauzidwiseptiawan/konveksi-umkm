"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import type { Invoice } from "@/types/entities/invoice.types";
import type { InvoiceFormValues } from "./data";
import { InvoicePaper, type InvoiceTemplateType } from "./invoice-paper";

export function PrintInvoice({
  invoice,
  templateType = "invoice",
}: {
  invoice: Invoice | InvoiceFormValues;
  templateType?: InvoiceTemplateType;
}) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div data-print-root>
      <InvoicePaper invoice={invoice} templateType={templateType} />
    </div>,
    document.body,
  );
}
