"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
  DataTable,
  DataTableFacetedFilter,
  useDataTable,
} from "@/components/ui/data-table";
import {
  useDeleteProduct,
  useProducts,
} from "@/hooks/queries/use-product-queries";
import { usePermissions } from "@/hooks/use-permissions";
import { ApiClientError } from "@/services/api-client";
import type { Product } from "@/types/entities/product.types";

import { useProductColumns } from "./product-columns";
import { ProductDialog } from "./product-dialog";
import { ProductGridCard } from "./product-grid-card";
import { ProductHeader } from "./product-header";

export function ProductsView() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("product.create");
  const canUpdate = hasPermission("product.update");
  const canDelete = hasPermission("product.delete");

  // Custom Hook Reusable DataTable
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
  } = useDataTable<{ status: string }>({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: { status: "ALL" },
  });

  const {
    data: productsData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useProducts(queryParams);
  const deleteMutation = useDeleteProduct();

  const handleCreate = useCallback(() => {
    setEditingProduct(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((product: Product) => {
    setEditingProduct(product);
    setDialogOpen(true);
  }, []);

  const handleDelete = useCallback(
    (product: Product) => {
      if (
        confirm(`Apakah Anda yakin ingin menghapus produk '${product.name}'?`)
      ) {
        deleteMutation.mutate(product.id, {
          onSuccess: () => {
            toast.success("Produk berhasil dihapus.");
          },
          onError: (err) => {
            if (err instanceof ApiClientError && err.statusCode === 409) {
              toast.error(
                "Produk tidak dapat dihapus karena masih terhubung dengan pesanan aktif.",
              );
            } else {
              toast.error(err.message || "Gagal menghapus produk.");
            }
          },
        });
      }
    },
    [deleteMutation],
  );

  const formatRupiah = useCallback((amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }, []);

  // Parsing data & meta response backend
  const rawData = productsData as unknown as {
    data?: Product[];
    meta?: { page: number; limit: number; total: number; totalPages: number };
  };
  const items: Product[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? (rawData as unknown as Product[])
      : [];
  const meta = rawData?.meta;

  // Custom hook untuk kolom tabel
  const columns = useProductColumns({
    sort,
    order,
    onSortOrder: setSortOrder,
    canUpdate,
    canDelete,
    onEdit: handleEdit,
    onDelete: handleDelete,
    formatRupiah,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header Halaman & Panduan */}
      <ProductHeader canCreate={canCreate} onCreate={handleCreate} />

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
        searchPlaceholder="Cari berdasarkan nama atau SKU produk..."
        sort={sort}
        order={order}
        onResetFilters={resetFilters}
        isFiltered={search !== "" || filters.status !== "ALL"}
        filterSlots={
          <DataTableFacetedFilter
            title="Status"
            value={filters.status}
            options={[
              { label: "Semua Status", value: "ALL" },
              { label: "Aktif", value: "ACTIVE" },
              { label: "Non-Aktif", value: "INACTIVE" },
            ]}
            onChange={(val) => setFilter("status", val)}
          />
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        emptyTitle="Belum ada produk dalam katalog"
        emptyMessage="Silakan tambahkan produk baru atau ubah kriteria pencarian dan filter Anda."
        renderGridItem={(product) => (
          <ProductGridCard
            key={product.id}
            product={product}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={handleEdit}
            onDelete={handleDelete}
            formatRupiah={formatRupiah}
          />
        )}
      />

      {/* Modal Dialog */}
      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editingProduct}
      />
    </div>
  );
}
