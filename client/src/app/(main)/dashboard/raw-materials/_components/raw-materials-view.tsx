"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import {
  useDeleteRawMaterial,
  useRawMaterials,
} from "@/hooks/queries/use-raw-material-queries";
import { usePermissions } from "@/hooks/use-permissions";
import { ApiClientError } from "@/services/api-client";
import type { RawMaterial } from "@/types/entities/raw-material.types";

import { useRawMaterialColumns } from "./raw-material-columns";
import { RawMaterialDialog } from "./raw-material-dialog";
import { RawMaterialGridCard } from "./raw-material-grid-card";
import { RawMaterialHeader } from "./raw-material-header";
import { StockAdjustDialog } from "./stock-adjust-dialog";

export function RawMaterialsView() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(
    null,
  );

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("raw-material.create");
  const canUpdate = hasPermission("raw-material.update");
  const canDelete = hasPermission("raw-material.delete");
  const canAdjust = hasPermission("raw-material.adjust-stock");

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
    resetFilters,
  } = useDataTable({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
  });

  const {
    data: materialsData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useRawMaterials(queryParams);
  const deleteMutation = useDeleteRawMaterial();

  const handleCreate = useCallback(() => {
    setEditingMaterial(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((mat: RawMaterial) => {
    setEditingMaterial(mat);
    setDialogOpen(true);
  }, []);

  const handleAdjustStock = useCallback((mat: RawMaterial) => {
    setEditingMaterial(mat);
    setAdjustOpen(true);
  }, []);

  const handleDelete = useCallback(
    (mat: RawMaterial) => {
      if (
        confirm(`Apakah Anda yakin ingin menghapus bahan baku '${mat.name}'?`)
      ) {
        deleteMutation.mutate(mat.id, {
          onSuccess: () => {
            toast.success("Bahan baku berhasil dihapus.");
          },
          onError: (err) => {
            if (err instanceof ApiClientError && err.statusCode === 409) {
              toast.error(
                "Bahan baku tidak dapat dihapus karena masih digunakan pada BOM produk.",
              );
            } else {
              toast.error(err.message || "Gagal menghapus bahan baku.");
            }
          },
        });
      }
    },
    [deleteMutation],
  );

  // Parsing data & meta response backend
  const rawData = materialsData as unknown as {
    data?: RawMaterial[];
    meta?: { page: number; limit: number; total: number; totalPages: number };
  };
  const items: RawMaterial[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? (rawData as unknown as RawMaterial[])
      : [];
  const meta = rawData?.meta;

  // Custom hook untuk kolom tabel
  const columns = useRawMaterialColumns({
    sort,
    order,
    onSortOrder: setSortOrder,
    canUpdate,
    canDelete,
    canAdjust,
    onEdit: handleEdit,
    onDelete: handleDelete,
    onAdjustStock: handleAdjustStock,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header Halaman & Panduan */}
      <RawMaterialHeader canCreate={canCreate} onCreate={handleCreate} />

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
        searchPlaceholder="Cari berdasarkan nama atau kode bahan baku..."
        sort={sort}
        order={order}
        onResetFilters={resetFilters}
        isFiltered={search !== ""}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        emptyTitle="Belum ada bahan baku dalam inventaris"
        emptyMessage="Silakan tambahkan bahan baku baru atau ubah kriteria pencarian Anda."
        renderGridItem={(material) => (
          <RawMaterialGridCard
            key={material.id}
            material={material}
            canUpdate={canUpdate}
            canDelete={canDelete}
            canAdjust={canAdjust}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAdjustStock={handleAdjustStock}
          />
        )}
      />

      {/* Modal Dialogs */}
      <RawMaterialDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        rawMaterial={editingMaterial}
      />

      <StockAdjustDialog
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        rawMaterial={editingMaterial}
      />
    </div>
  );
}
