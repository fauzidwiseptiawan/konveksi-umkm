"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  DataTable,
  DataTableFacetedFilter,
  useDataTable,
} from "@/components/ui/data-table";
import {
  useCancelInvoice,
  useInvoices,
} from "@/hooks/queries/use-invoice-queries";
import { usePermissions } from "@/hooks/use-permissions";
import type { Invoice } from "@/types/entities/invoice.types";

import { useInvoiceColumns } from "./invoice-columns";
import { InvoiceKpiCards } from "./invoice-kpi-cards";
import { InvoiceListHeader } from "./invoice-list-header";
import { MarkPaidSheet } from "./mark-paid-sheet";
import { PaymentSheet } from "./payment-sheet";

export function InvoiceListView() {
  const [markPaidOpen, setMarkPaidOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("invoice.create");
  const canMarkPaid = hasPermission("invoice.mark-paid");
  const canCancel = hasPermission("invoice.cancel");

  // Reusable DataTable Custom Hook
  const {
    queryParams,
    page,
    setPage,
    limit,
    setLimit,
    search,
    setSearch,
    sort,
    order,
    setSortOrder,
    filters,
    setFilter,
    resetFilters,
  } = useDataTable({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: { status: "ALL" },
  });

  // Fetch invoices with backend query params
  const apiQueryParams = {
    ...queryParams,
    status: filters.status === "ALL" ? undefined : (filters.status as any),
  };

  const {
    data: invoicesRes,
    isLoading,
    isFetching,
    isError,
    error,
  } = useInvoices(apiQueryParams);

  const cancelMutation = useCancelInvoice();

  const handleMarkPaid = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setMarkPaidOpen(true);
  }, []);

  const handleRecordPayment = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setPaymentOpen(true);
  }, []);

  const handleCancelInvoice = useCallback(
    (invoice: Invoice) => {
      if (
        confirm(
          `Apakah Anda yakin ingin membatalkan faktur '${invoice.invoiceNumber}'?`,
        )
      ) {
        cancelMutation.mutate(invoice.id, {
          onSuccess: () => {
            toast.success("Faktur berhasil dibatalkan.");
          },
          onError: (err) => {
            toast.error(err.message || "Gagal membatalkan faktur.");
          },
        });
      }
    },
    [cancelMutation],
  );

  // Unpack backend response envelope
  const rawData = invoicesRes as any;
  const items: Invoice[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? rawData
      : [];
  const meta = rawData?.meta;

  const columns = useInvoiceColumns({
    sort,
    order,
    onSortOrder: setSortOrder,
    canMarkPaid,
    canCancel,
    onMarkPaid: handleMarkPaid,
    onRecordPayment: handleRecordPayment,
    onCancel: handleCancelInvoice,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header Halaman */}
      <InvoiceListHeader canCreate={canCreate} />

      {/* KPI Cards Ringkasan Keuangan */}
      {!isLoading && !isError && <InvoiceKpiCards invoices={items} />}

      {/* Reusable Standard DataTable */}
      <DataTable
        columns={columns}
        data={items}
        meta={meta}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        error={error}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nomor faktur, nomor order, atau nama pelanggan..."
        sort={sort}
        order={order}
        onResetFilters={resetFilters}
        isFiltered={search !== "" || filters.status !== "ALL"}
        emptyTitle="Belum ada data faktur"
        emptyMessage="Silakan buat faktur baru dari pesanan yang terdaftar."
        filterSlots={
          <DataTableFacetedFilter
            title="Status Faktur"
            value={filters.status}
            options={[
              { label: "Semua Status", value: "ALL" },
              { label: "Belum Bayar", value: "UNPAID" },
              { label: "Sebagian", value: "PARTIAL_PAID" },
              { label: "Lunas", value: "PAID" },
              { label: "Dibatalkan", value: "CANCELLED" },
            ]}
            onChange={(val) => setFilter("status", val)}
          />
        }
      />

      {/* Modal Sheets */}
      <MarkPaidSheet
        open={markPaidOpen}
        onOpenChange={setMarkPaidOpen}
        invoice={selectedInvoice}
      />

      <PaymentSheet
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        invoice={selectedInvoice}
      />
    </div>
  );
}
