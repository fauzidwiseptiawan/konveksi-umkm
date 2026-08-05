"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableFacetedFilter,
  useDataTable,
} from "@/components/ui/data-table";
import {
  useChangeDesignStatus,
  useDeleteDesign,
  useDesigns,
  useSavePlacement,
} from "@/hooks/queries/use-design-queries";
import { usePermissions } from "@/hooks/use-permissions";
import { ApiClientError } from "@/services/api-client";
import type { Design } from "@/types/entities/design.types";

import { Design2DCanvas } from "./design-2d-canvas";
import { Design3DPreview } from "./design-3d-preview";
import { useDesignColumns } from "./design-columns";
import { DesignCreateDialog } from "./design-create-dialog";
import { DesignGridCard } from "./design-grid-card";
import { DesignHeader } from "./design-header";
import { DesignKpiCards } from "./design-kpi-cards";
import { DesignUploadDialog } from "./design-upload-dialog";

export function DesignsView() {
  const [activeTab, setActiveTab] = useState<"list" | "studio2d" | "preview3d">("list");
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadType, setUploadType] = useState<"mockup" | "vector">("mockup");
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);

  // Active 2D Canvas snapshot URL & Garment Color for 3D Three.js Texture Preview
  const [activeTextureUrl, setActiveTextureUrl] = useState<string | null>(null);
  const [activeGarmentColor, setActiveGarmentColor] = useState<string>("#18181b");

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("design.create");
  const canUpdate = hasPermission("design.update");
  const canDelete = hasPermission("design.delete");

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
  } = useDataTable<{ status: string }>({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: { status: "ALL" },
  });

  const { data: designsData, isLoading, isFetching, isError, error } = useDesigns(queryParams);
  const deleteMutation = useDeleteDesign();
  const changeStatusMutation = useChangeDesignStatus();
  const savePlacementMutation = useSavePlacement();

  const handleOpen2DStudio = useCallback((design: Design) => {
    setSelectedDesign(design);
    setActiveTab("studio2d");
  }, []);

  const handleOpen3DPreview = useCallback((design: Design) => {
    setSelectedDesign(design);
    const latest = design.latestRevision || design.revisions?.[0];
    if (latest?.mockupUrl) {
      setActiveTextureUrl(latest.mockupUrl);
    }
    setActiveTab("preview3d");
  }, []);

  const handleOpenUploadMockup = useCallback((design: Design) => {
    setSelectedDesign(design);
    setUploadType("mockup");
    setUploadDialogOpen(true);
  }, []);

  const handleOpenUploadVector = useCallback((design: Design) => {
    setSelectedDesign(design);
    setUploadType("vector");
    setUploadDialogOpen(true);
  }, []);

  const handleApprove = useCallback(
    (design: Design) => {
      if (confirm(`Setujui draft desain '${design.title}'?`)) {
        changeStatusMutation.mutate(
          { id: design.id, input: { status: "APPROVED" } },
          {
            onSuccess: () => {
              toast.success("Status desain berhasil diubah menjadi APPROVED.");
            },
            onError: (err) => {
              if (err instanceof ApiClientError) {
                toast.error(err.message || "Gagal menyetujui desain.");
              }
            },
          },
        );
      }
    },
    [changeStatusMutation],
  );

  const handleDelete = useCallback(
    (design: Design) => {
      if (confirm(`Apakah Anda yakin ingin menghapus desain '${design.title}'?`)) {
        deleteMutation.mutate(design.id, {
          onSuccess: () => {
            toast.success("Desain berhasil dihapus.");
          },
          onError: (err) => {
            if (err instanceof ApiClientError) {
              toast.error(err.message || "Gagal menghapus desain.");
            }
          },
        });
      }
    },
    [deleteMutation],
  );

  // Export 2D Snapshot & Save Placement to Backend
  const handleExport2DCanvas = useCallback(
    (dataUrl: string, placement: any, color?: string) => {
      setActiveTextureUrl(dataUrl);
      if (color) setActiveGarmentColor(color);

      const latestRev = selectedDesign?.latestRevision || selectedDesign?.revisions?.[0];
      if (latestRev) {
        savePlacementMutation.mutate(
          {
            revisionId: latestRev.id,
            data: placement,
          },
          {
            onSuccess: () => {
              toast.success("Koordinat penempatan 2D berhasil disimpan ke server.");
            },
          },
        );
      }

      // Switch to 3D Preview to view texture mapping immediately
      setActiveTab("preview3d");
    },
    [selectedDesign, savePlacementMutation],
  );

  // Parse backend data payload
  const rawData = designsData as unknown as {
    data?: Design[];
    meta?: { page: number; limit: number; total: number; totalPages: number };
  };
  const items: Design[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? (rawData as unknown as Design[])
      : [];
  const meta = rawData?.meta;

  // Columns definition
  const columns = useDesignColumns({
    sort,
    order,
    onSortOrder: setSortOrder,
    canUpdate,
    canDelete,
    onOpen2DStudio: handleOpen2DStudio,
    onOpen3DPreview: handleOpen3DPreview,
    onUploadMockup: handleOpenUploadMockup,
    onUploadVector: handleOpenUploadVector,
    onApprove: handleApprove,
    onDelete: handleDelete,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Mode Switcher */}
      <DesignHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === "list" && (
        <>
          {/* KPI Cards Ringkasan */}
          <DesignKpiCards
            designs={items}
            isLoading={isLoading}
            isFetching={isFetching}
          />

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
            searchPlaceholder="Cari berdasarkan judul desain atau nomor SPK..."
            sort={sort}
            order={order}
            onResetFilters={resetFilters}
            isFiltered={search !== "" || filters.status !== "ALL"}
            filterSlots={
              <DataTableFacetedFilter
                title="Status Persetujuan"
                value={filters.status}
                options={[
                  { label: "Semua Status", value: "ALL" },
                  { label: "Draft Desain", value: "DRAFT" },
                  { label: "Menunggu Review", value: "IN_REVIEW" },
                  { label: "Disetujui (ACC)", value: "APPROVED" },
                  { label: "Revisi Diminta", value: "REVISION_REQUESTED" },
                ]}
                onChange={(val) => setFilter("status", val)}
              />
            }
            actionSlots={
              canCreate && (
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  className="h-8 px-3 rounded-lg text-xs font-semibold gap-1.5 shadow-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer shrink-0"
                >
                  <Plus className="size-3.5 stroke-[2.5]" />
                  Buat Draft Desain
                </Button>
              )
            }
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            emptyTitle="Belum ada draft desain terdaftar"
            emptyMessage="Silakan buat draft desain baru atau ubah kata kunci pencarian Anda."
            renderGridItem={(design) => (
              <DesignGridCard
                key={design.id}
                design={design}
                canUpdate={canUpdate}
                canDelete={canDelete}
                onOpen2DStudio={handleOpen2DStudio}
                onOpen3DPreview={handleOpen3DPreview}
                onUploadMockup={handleOpenUploadMockup}
                onUploadVector={handleOpenUploadVector}
                onApprove={handleApprove}
                onDelete={handleDelete}
              />
            )}
          />
        </>
      )}

      {activeTab === "studio2d" && (
        <Design2DCanvas onExportCanvas={handleExport2DCanvas} />
      )}

      {activeTab === "preview3d" && (
        <Design3DPreview
          textureUrl={activeTextureUrl}
          garmentColor={activeGarmentColor}
        />
      )}

      {/* Modal Buat Draft Desain Baru */}
      <DesignCreateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {/* Modal Upload Revisi */}
      <DesignUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        design={selectedDesign}
        type={uploadType}
      />
    </div>
  );
}
