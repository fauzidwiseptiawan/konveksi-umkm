"use client";

import { useMemo, useState } from "react";
import { DataTable, DataTableFacetedFilter, useDataTable } from "@/components/ui/data-table";
import { useUsers } from "@/hooks/queries/use-user-queries";
import { useRoles } from "@/hooks/queries/use-role-queries";
import type { UserItem } from "@/types/user.types";
import { UsersHeader } from "./users-header";
import { getUsersColumns } from "./users-columns";
import { UsersGridCard } from "./users-grid-card";
import { UserSheet } from "./user-sheet";

export function UsersView() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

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
    handleSort,
    filters,
    setFilter,
    resetFilters,
  } = useDataTable<{ roleId?: string; isActive?: string }>({
    initialSort: "createdAt",
    initialOrder: "desc",
    initialLimit: 10,
    initialFilters: {
      roleId: "ALL",
      isActive: "ALL",
    },
  });

  const { data: response, isLoading, isFetching, isError, error } = useUsers(queryParams);
  const { data: roles = [] } = useRoles();

  const users = response?.data || [];
  const meta = response?.meta;

  const handleCreate = () => {
    setEditingUser(null);
    setDialogOpen(true);
  };

  const handleEdit = (user: UserItem) => {
    setEditingUser(user);
    setDialogOpen(true);
  };

  const columns = useMemo(
    () =>
      getUsersColumns({
        sort,
        order,
        onSortOrder: handleSort,
        onEdit: handleEdit,
      }),
    [sort, order, handleSort],
  );

  const roleFilterOptions = useMemo(
    () => [
      { label: "Semua Role", value: "ALL" },
      ...roles.map((r) => ({ label: r.name, value: r.id })),
    ],
    [roles],
  );

  const statusFilterOptions = useMemo(
    () => [
      { label: "Semua Status", value: "ALL" },
      { label: "Aktif", value: "true" },
      { label: "Non-Aktif", value: "false" },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <UsersHeader onAddUser={handleCreate} />

      <DataTable
        columns={columns}
        data={users}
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
        sort={sort}
        order={order}
        onSortChange={handleSort}
        onResetFilters={resetFilters}
        isFiltered={Boolean(search || (filters.roleId && filters.roleId !== "ALL") || (filters.isActive && filters.isActive !== "ALL"))}
        searchPlaceholder="Cari nama, email, no HP..."
        filterSlots={
          <>
            <DataTableFacetedFilter
              title="Role"
              value={filters.roleId || "ALL"}
              options={roleFilterOptions}
              onChange={(val) => setFilter("roleId", val)}
            />
            <DataTableFacetedFilter
              title="Status"
              value={filters.isActive || "ALL"}
              options={statusFilterOptions}
              onChange={(val) => setFilter("isActive", val)}
            />
          </>
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        renderGridItem={(user) => <UsersGridCard key={user.id} user={user} onEdit={handleEdit} />}
      />

      <UserSheet
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editingUser}
      />
    </div>
  );
}
