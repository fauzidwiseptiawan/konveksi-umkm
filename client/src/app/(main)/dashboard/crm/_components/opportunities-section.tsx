"use client";

import * as React from "react";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  Edit2,
  MoreHorizontal,
  Plus,
  Trash2,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDataTable } from "@/components/ui/data-table";
import { useCustomers, useDeleteCustomer } from "@/hooks/queries/use-customer-queries";
import type { Customer } from "@/types/entities/customer.types";
import { CustomerDialog } from "./customer-dialog";

export function OpportunitiesSection() {
  const {
    queryParams,
    page,
    setPage,
    search,
    setSearch,
  } = useDataTable({
    initialLimit: 10,
    initialSort: "createdAt",
    initialOrder: "desc",
  });

  const { data: response, isLoading } = useCustomers(queryParams);

  const customers: Customer[] = React.useMemo(() => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray((response as any).data)) return (response as any).data;
    return [];
  }, [response]);

  const meta = (response as any)?.meta;
  const total = meta?.total ?? customers.length;
  const totalPages = meta?.totalPages ?? (total > 0 ? Math.ceil(total / (queryParams?.limit || 10)) : 1);

  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const deleteMutation = useDeleteCustomer();

  const handleCreate = () => {
    setSelectedCustomer(null);
    setDialogOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus data pelanggan ini?")) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <section>
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="leading-none text-xl font-bold">Daftar Pelanggan (CRM)</CardTitle>
              <CardDescription className="mt-1">
                Kelola basis data pelanggan, nomor kontak, NPWP, dan histori transaksi konveksi.
              </CardDescription>
            </div>
            <Button size="sm" onClick={handleCreate} className="self-start sm:self-auto">
              <Plus className="mr-1.5 size-4" /> Tambah Pelanggan
            </Button>
          </div>

          <CardAction className="pt-2">
            <div className="flex items-center gap-2">
              <Input
                className="h-8 w-56 md:w-72 text-xs"
                placeholder="Cari nama, hp, email, atau NPWP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 px-0">
          <div className="overflow-x-auto">
            <Table className="**:data-[slot='table-cell']:px-4 **:data-[slot='table-head']:px-4 **:data-[slot='table-cell']:py-3 text-xs">
              <TableHeader className="border-t **:data-[slot='table-head']:h-10 **:data-[slot='table-head']:font-semibold **:data-[slot='table-head']:text-foreground">
                <TableRow>
                  <TableHead>Nama Pelanggan</TableHead>
                  <TableHead>Kontak (HP & Email)</TableHead>
                  <TableHead>Alamat & NPWP</TableHead>
                  <TableHead>Tanggal Terdaftar</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="**:data-[slot='table-row']:border-border/50">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="size-5 animate-spin" /> Memuat data pelanggan...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : customers.length > 0 ? (
                  customers.map((cust) => (
                    <TableRow key={cust.id} className="hover:bg-muted/40">
                      {/* Nama & Avatar */}
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 font-bold text-primary text-xs">
                            {cust.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-foreground block">
                              {cust.name}
                            </span>
                            {cust.notes && (
                              <span className="text-[11px] text-muted-foreground line-clamp-1">
                                {cust.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Kontak */}
                      <TableCell>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 font-medium text-foreground">
                            <Phone className="size-3 text-muted-foreground" /> {cust.phone}
                          </div>
                          {cust.email && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Mail className="size-3" /> {cust.email}
                            </div>
                          )}
                        </div>
                      </TableCell>

                      {/* Alamat & NPWP */}
                      <TableCell>
                        <div className="space-y-1">
                          {cust.address ? (
                            <span className="text-muted-foreground flex items-center gap-1 line-clamp-1">
                              <MapPin className="size-3 shrink-0" /> {cust.address}
                            </span>
                          ) : (
                            <span className="text-muted-foreground italic">-</span>
                          )}
                          {cust.npwp && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono">
                              <FileText className="size-2.5 mr-1" /> NPWP: {cust.npwp}
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      {/* Tanggal Terdaftar */}
                      <TableCell className="text-muted-foreground">
                        {format(new Date(cust.createdAt), "dd MMM yyyy", { locale: localeID })}
                      </TableCell>

                      {/* Dropdown Aksi */}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="size-7">
                              <MoreHorizontal className="size-4" />
                              <span className="sr-only">Buka menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuLabel className="text-xs">Aksi Pelanggan</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleEdit(cust)}>
                              <Edit2 className="mr-2 size-3.5" /> Edit Data
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(cust.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 size-3.5" /> Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      {search ? "Pelanggan tidak ditemukan." : "Belum ada data pelanggan."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Footer Paginasi */}
          <div className="flex items-center justify-between gap-4 px-4 pb-1">
            <p className="text-muted-foreground text-xs">
              Menampilkan {customers.length} dari total {total} pelanggan
            </p>

            {totalPages > 1 && (
              <Pagination className="mx-0 w-auto justify-end">
                <PaginationContent className="gap-1 text-xs">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        if (page > 1) setPage(page - 1);
                      }}
                    />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <PaginationItem key={p}>
                      <PaginationLink
                        href="#"
                        isActive={page === p}
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(p);
                        }}
                      >
                        {p}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      className={page >= totalPages ? "pointer-events-none opacity-50" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        if (page < totalPages) setPage(page + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </CardContent>
      </Card>

      <CustomerDialog
        customer={selectedCustomer}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </section>
  );
}
