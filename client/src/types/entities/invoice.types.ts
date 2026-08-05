// ============================================================
// DOMAIN: Invoice (Faktur)
// ============================================================

export type InvoiceStatus = "UNPAID" | "PARTIAL_PAID" | "PAID" | "CANCELLED";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  status: InvoiceStatus;
  issuedAt: string;
  dueAt?: string | null;
  paidAt?: string | null;
  paymentMethod?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;

  // Relations
  order?: InvoiceOrder;
  payments?: Payment[];
}

export interface InvoiceOrder {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  sablonTechnique?: string | null;
  colorCount?: number | null;
  estimatedProductionTime?: string | null;
  materialStandard?: string | null;
  dpPercentage?: number | null;
  customer?: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    npwp?: string | null;
  };
  items?: Array<{
    id: string;
    size?: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    notes?: string | null;
    product?: {
      id: string;
      name: string;
      sku: string;
      unit: string;
    };
  }>;
  design?: {
    id: string;
    status: string;
    activeVersion: number;
    revisions?: Array<{
      id: string;
      versionNumber: number;
      fileUrl: string;
      filePngUrl?: string | null;
    }>;
  } | null;
}

// ============================================================
// DOMAIN: Payment (Pembayaran / DP Tracking)
// ============================================================

export type PaymentMethod = "CASH" | "TRANSFER" | "QRIS";
export type PaymentType = "DP" | "PARTIAL" | "FULL";

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  type: PaymentType;
  paidAt: string;
  proofUrl?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;

  // Relations
  invoice?: Invoice;
}

// ============================================================
// DOMAIN: Input DTOs
// ============================================================

export interface CreateInvoiceInput {
  orderId: string;
  dueAt?: string;
  notes?: string;
}

export interface MarkInvoicePaidInput {
  paymentMethod: string;
  paidAt?: string;
  notes?: string;
}

export interface CreatePaymentInput {
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  type: PaymentType;
  paidAt?: string;
  notes?: string;
}

// Query params khusus invoice
export interface InvoiceQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  status?: InvoiceStatus;
  include?: boolean;
}

// Query params khusus payment
export interface PaymentQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  invoiceId?: string;
  type?: PaymentType;
  paymentMethod?: PaymentMethod;
  include?: boolean;
}
