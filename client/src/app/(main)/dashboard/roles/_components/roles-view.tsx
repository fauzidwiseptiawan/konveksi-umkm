"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import { useDeleteRole, usePermissionsList, useRoles } from "@/hooks/queries/use-role-queries";
import { usePermissions } from "@/hooks/use-permissions";
import { ApiClientError } from "@/services/api-client";
import type { Role } from "@/types/entities/role.types";

import { useRoleColumns } from "./role-columns";
import { RoleDialog } from "./role-dialog";
import { RoleGridCard } from "./role-grid-card";
import { RoleHeader } from "./role-header";
import { RoleKpiCards } from "./role-kpi-cards";

export function RolesView() {
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("role.create");
  const canUpdate = hasPermission("role.update");
  const canDelete = hasPermission("role.delete");

  // Reusable DataTable Custom Hook
  const {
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
    initialSort: "code",
    initialOrder: "asc",
    initialLimit: 10,
  });

  const { data: rolesData, isLoading, isFetching, isError, error } = useRoles();
  const { data: permissions = [] } = usePermissionsList();
  const deleteMutation = useDeleteRole();

  const handleCreate = useCallback(() => {
    setEditingRole(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((role: Role) => {
    setEditingRole(role);
    setDialogOpen(true);
  }, []);

  const handleDelete = useCallback(
    (role: Role) => {
      if (confirm(`Apakah Anda yakin ingin menghapus role '${role.name}'?`)) {
        deleteMutation.mutate(role.id, {
          onSuccess: () => {
            toast.success("Role berhasil dihapus.");
          },
          onError: (err) => {
            if (err instanceof ApiClientError && err.statusCode === 400) {
              toast.error(
                err.message ||
                  "Role sistem atau role yang sedang digunakan tidak dapat dihapus.",
              );
            } else {
              toast.error(err.message || "Gagal menghapus role.");
            }
          },
        });
      }
    },
    [deleteMutation],
  );

  // Parsing data payload
  const roles: Role[] = Array.isArray(rolesData) ? rolesData : [];

  // 1. Search Filter
  const filteredRoles = useMemo(() => {
    if (!search.trim()) return roles;
    const query = search.toLowerCase().trim();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(query) ||
        r.code.toLowerCase().includes(query) ||
        (r.description && r.description.toLowerCase().includes(query)),
    );
  }, [roles, search]);

  // 2. Client-side Sorting
  const sortedRoles = useMemo(() => {
    return [...filteredRoles].sort((a, b) => {
      const aVal = String(a[sort as keyof Role] ?? "").toLowerCase();
      const bVal = String(b[sort as keyof Role] ?? "").toLowerCase();

      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredRoles, sort, order]);

  // 3. Client-side Pagination & Meta
  const totalItems = sortedRoles.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const paginatedRoles = useMemo(() => {
    const start = (page - 1) * limit;
    return sortedRoles.slice(start, start + limit);
  }, [sortedRoles, page, limit]);

  const meta = useMemo(
    () => ({
      page,
      limit,
      total: totalItems,
      totalPages,
    }),
    [page, limit, totalItems, totalPages],
  );

  // Custom hook untuk kolom tabel
  const columns = useRoleColumns({
    sort,
    order,
    onSortOrder: setSortOrder,
    canUpdate,
    canDelete,
    onEdit: handleEdit,
    onDelete: handleDelete,
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header Halaman & Panduan */}
      <RoleHeader canCreate={canCreate} onCreate={handleCreate} />

      {/* KPI Cards Ringkasan Role & Hak Akses */}
      <RoleKpiCards
        roles={roles}
        totalPermissionsCount={permissions.length}
        isLoading={isLoading}
        isFetching={isFetching}
      />

      {/* Reusable Standard DataTable */}
      <DataTable
        columns={columns}
        data={paginatedRoles}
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
        searchPlaceholder="Cari berdasarkan nama atau kode role..."
        sort={sort}
        order={order}
        onResetFilters={resetFilters}
        isFiltered={search !== ""}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        emptyTitle="Belum ada role terdaftar"
        emptyMessage="Silakan tambahkan role baru atau ubah kriteria pencarian Anda."
        renderGridItem={(role) => (
          <RoleGridCard
            key={role.id}
            role={role}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      />

      {/* Modal Dialog */}
      <RoleDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        role={editingRole}
      />
    </div>
  );
}
