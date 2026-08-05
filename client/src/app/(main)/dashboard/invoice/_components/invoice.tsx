"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useCreateInvoice } from "@/hooks/queries/use-invoice-queries";
import { useCreateOrder } from "@/hooks/queries/use-order-queries";
import type { Customer } from "@/types/entities/customer.types";
import type { Invoice as InvoiceEntity } from "@/types/entities/invoice.types";
import type { Order } from "@/types/entities/order.types";
import { DynamicOrderItemForm, InvoiceForm } from "./invoice-form";
import { InvoicePreview } from "./invoice-preview";
import type { InvoiceTemplateType } from "./invoice-paper";
import { defaultInvoiceValues } from "./data";

export function Invoice() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createOrderMutation = useCreateOrder();
  const createInvoiceMutation = useCreateInvoice();

  // Baca URL query params dari Kalender: ?deadline=YYYY-MM-DD&mode=create
  const urlDeadline = searchParams.get("deadline") ?? "";
  const urlMode = searchParams.get("mode") === "create" ? "create" : "select";

  // Mode: select existing vs create new order
  const [mode, setMode] = useState<"select" | "create">(urlMode);

  // Template Tab State (Standard, Payment, Business)
  const [templateType, setTemplateType] = useState<InvoiceTemplateType>("invoice");

  // Mode 1: Select existing order states
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Mode 2: Create new order states
  const [customerId, setCustomerId] = useState<string>("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [sablonTechnique, setSablonTechnique] = useState<string>("Plastisol Premium");
  const [colorCount, setColorCount] = useState<number>(3);
  // Jika ada tanggal dari kalender (klik tanggal), gunakan sebagai deadline pesanan baru
  const [deadline, setDeadline] = useState<string>(urlDeadline);
  const [estimatedProductionTime, setEstimatedProductionTime] = useState<string>("7 - 14 Hari Kerja");
  const [materialStandard, setMaterialStandard] = useState<string>("Cotton Combed 30s Premium");
  const [dpPercentage, setDpPercentage] = useState<number>(50);
  const [items, setItems] = useState<DynamicOrderItemForm[]>([
    {
      id: "item-1",
      productId: "",
      size: "M",
      quantity: 12,
      unitPrice: 0,
      subtotal: 0,
    },
  ]);

  // Shared Due Date & Notes — gunakan deadline dari kalender + 14 hari sebagai default jatuh tempo
  const defaultDueDate = urlDeadline
    ? new Date(new Date(urlDeadline).getTime() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0]
    : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
  const [dueAt, setDueAt] = useState<string>(defaultDueDate);
  const [notes, setNotes] = useState<string>("");

  // Handlers for mode 1
  const handleSelectOrder = (orderId: string, orderObj?: Order) => {
    setSelectedOrderId(orderId);
    setSelectedOrder(orderObj || null);
  };

  // Handlers for mode 2
  const handleSelectCustomer = (cId: string, customerObj?: Customer) => {
    setCustomerId(cId);
    setSelectedCustomer(customerObj || null);
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        productId: "",
        size: "M",
        quantity: 12,
        unitPrice: 0,
        subtotal: 0,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (id: string, field: keyof DynamicOrderItemForm, value: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        if (field === "quantity" || field === "unitPrice") {
          const qty = Number(updated.quantity) || 0;
          const price = Number(updated.unitPrice) || 0;
          updated.subtotal = qty * price;
        }
        return updated;
      })
    );
  };

  // Construct real-time live preview invoice object
  const liveInvoice: InvoiceEntity | typeof defaultInvoiceValues = mode === "select"
    ? (selectedOrder
        ? {
            id: "preview-id",
            invoiceNumber: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-DRAFT`,
            orderId: selectedOrder.id,
            status: "UNPAID",
            issuedAt: new Date().toISOString(),
            dueAt: dueAt ? new Date(dueAt).toISOString() : null,
            paidAt: null,
            paymentMethod: null,
            notes: notes || selectedOrder.notes || null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            order: {
              id: selectedOrder.id,
              orderNumber: selectedOrder.orderNumber,
              totalAmount: Number(selectedOrder.totalAmount),
              status: selectedOrder.status,
              sablonTechnique: sablonTechnique || selectedOrder.sablonTechnique || "Plastisol Premium",
              colorCount: colorCount || selectedOrder.colorCount || 3,
              estimatedProductionTime: estimatedProductionTime || selectedOrder.estimatedProductionTime || "7 - 14 Hari Kerja",
              materialStandard: materialStandard || selectedOrder.materialStandard || "Cotton Combed 30s Premium",
              dpPercentage: dpPercentage || selectedOrder.dpPercentage || 50,
              customer: selectedOrder.customer
                ? {
                    id: selectedOrder.customer.id,
                    name: selectedOrder.customer.name,
                    phone: selectedOrder.customer.phone,
                    email: selectedOrder.customer.email,
                  }
                : undefined,
              items: selectedOrder.items
                ? selectedOrder.items.map((item) => ({
                    id: item.id,
                    quantity: item.quantity,
                    size: item.size,
                    unitPrice: Number(item.unitPrice),
                    subtotal: Number(item.subtotal),
                    notes: item.notes,
                    product: item.product
                      ? {
                          id: item.product.id,
                          name: item.product.name,
                          sku: item.product.sku,
                          unit: item.product.unit,
                        }
                      : undefined,
                  }))
                : [],
            },
            payments: [],
          }
        : defaultInvoiceValues)
    : {
        // Mode 2: Live preview for new order creation
        id: "preview-new-id",
        invoiceNumber: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-NEW`,
        orderId: "new-order-id",
        status: "UNPAID",
        issuedAt: new Date().toISOString(),
        dueAt: dueAt ? new Date(dueAt).toISOString() : null,
        paidAt: null,
        paymentMethod: null,
        notes: notes || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        order: {
          id: "new-order-id",
          orderNumber: "ORD-DRAFT",
          totalAmount: items.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0),
          status: "PENDING",
          sablonTechnique: sablonTechnique,
          colorCount: colorCount,
          estimatedProductionTime: estimatedProductionTime,
          materialStandard: materialStandard,
          dpPercentage: dpPercentage,
          customer: selectedCustomer
            ? {
                id: selectedCustomer.id,
                name: selectedCustomer.name,
                phone: selectedCustomer.phone,
                email: selectedCustomer.email,
                address: selectedCustomer.address,
                npwp: selectedCustomer.npwp,
              }
            : {
                id: "sample-c",
                name: "Nama Pelanggan Baru",
                phone: "08123456789",
                email: "pelanggan@example.com",
              },
          items: items.map((i, idx) => ({
            id: i.id || String(idx),
            quantity: i.quantity,
            size: i.size,
            unitPrice: i.unitPrice,
            subtotal: i.subtotal,
            notes: i.notes,
            product: {
              id: i.productId || "p-draft",
              name: "Produk Konveksi",
              sku: "SKU-KONVEKSI",
              unit: "pcs",
            },
          })),
        },
        payments: [],
      };

  const isSubmitting = createOrderMutation.isPending || createInvoiceMutation.isPending;

  const handleSubmit = () => {
    if (mode === "select") {
      if (!selectedOrderId) {
        toast.error("Silakan pilih pesanan pelanggan terlebih dahulu.");
        return;
      }

      createInvoiceMutation.mutate(
        {
          orderId: selectedOrderId,
          dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
          notes: notes || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Faktur baru berhasil dibuat!");
            router.push("/dashboard/invoice");
          },
          onError: (err: any) => {
            toast.error(err.message || "Gagal membuat faktur baru.");
          },
        }
      );
    } else {
      // Mode === "create": Step 1 Create Order -> Step 2 Create Invoice
      if (!customerId) {
        toast.error("Silakan pilih pelanggan terlebih dahulu.");
        return;
      }

      const validItems = items.filter((i) => Boolean(i.productId) && i.quantity > 0);
      if (validItems.length === 0) {
        toast.error("Silakan pilih minimal 1 item barang yang valid.");
        return;
      }

      createOrderMutation.mutate(
        {
          customerId,
          sablonTechnique: sablonTechnique || undefined,
          colorCount: colorCount ? Number(colorCount) : undefined,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
          estimatedProductionTime: estimatedProductionTime || undefined,
          materialStandard: materialStandard || undefined,
          dpPercentage: dpPercentage ? Number(dpPercentage) : undefined,
          notes: notes || undefined,
          items: validItems.map((i) => ({
            productId: i.productId,
            size: i.size as any,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
            notes: i.notes || undefined,
          })),
        },
        {
          onSuccess: (orderRes: any) => {
            const newOrder = orderRes?.data || orderRes;
            const newOrderId = newOrder?.id;

            if (!newOrderId) {
              toast.error("Gagal mendapatkan ID pesanan baru.");
              return;
            }

            // Step 2: Create Invoice for the newly generated order
            createInvoiceMutation.mutate(
              {
                orderId: newOrderId,
                dueAt: dueAt ? new Date(dueAt).toISOString() : undefined,
                notes: notes || undefined,
              },
              {
                onSuccess: () => {
                  toast.success(
                    `Pesanan #${newOrder.orderNumber || ""} & Faktur berhasil diterbitkan!`
                  );
                  router.push("/dashboard/invoice");
                },
                onError: (err: any) => {
                  toast.error(
                    `Pesanan berhasil dibuat, namun faktur gagal: ${err.message || ""}`
                  );
                  router.push("/dashboard/invoice");
                },
              }
            );
          },
          onError: (err: any) => {
            toast.error(err.message || "Gagal membuat pesanan baru.");
          },
        }
      );
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12 items-start w-full h-full min-h-0">
      <div className="lg:col-span-6 xl:col-span-5 h-full min-h-0">
        <InvoiceForm
          mode={mode}
          onModeChange={setMode}
          templateType={templateType}
          onTemplateTypeChange={setTemplateType}
          selectedOrderId={selectedOrderId}
          onSelectOrder={handleSelectOrder}
          selectedOrder={selectedOrder}
          customerId={customerId}
          onCustomerIdChange={handleSelectCustomer}
          sablonTechnique={sablonTechnique}
          onSablonTechniqueChange={setSablonTechnique}
          colorCount={colorCount}
          onColorCountChange={setColorCount}
          deadline={deadline}
          onDeadlineChange={setDeadline}
          estimatedProductionTime={estimatedProductionTime}
          onEstimatedProductionTimeChange={setEstimatedProductionTime}
          materialStandard={materialStandard}
          onMaterialStandardChange={setMaterialStandard}
          dpPercentage={dpPercentage}
          onDpPercentageChange={setDpPercentage}
          items={items}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onUpdateItem={handleUpdateItem}
          dueAt={dueAt}
          onDueAtChange={setDueAt}
          notes={notes}
          onNotesChange={setNotes}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>
      <div className="lg:col-span-6 xl:col-span-7 h-full min-h-0">
        <InvoicePreview invoice={liveInvoice} templateType={templateType} />
      </div>
    </div>
  );
}
