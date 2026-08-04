"use client";

import { Shield, ShieldCheck, Users } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Role } from "@/types/entities/role.types";

interface RoleKpiCardsProps {
  roles: Role[];
  totalPermissionsCount: number;
  isLoading?: boolean;
  isFetching?: boolean;
}

export function RoleKpiCards({
  roles,
  totalPermissionsCount,
  isLoading,
  isFetching,
}: RoleKpiCardsProps) {
  const totalRoles = roles.length;
  const totalAssignedUsers = roles.reduce(
    (acc, r) => acc + (r._count?.users ?? 0),
    0,
  );

  const showSkeleton = isLoading || isFetching;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Total Peran (Roles)
          </CardTitle>
          <Shield className="size-4 text-primary" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{totalRoles}</div>
          )}
          <p className="text-muted-foreground text-xs">Role terkonfigurasi</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Total Hak Akses (Izin)
          </CardTitle>
          <ShieldCheck className="size-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{totalPermissionsCount}</div>
          )}
          <p className="text-muted-foreground text-xs">Izin fitur & modul</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Staf Terdaftar
          </CardTitle>
          <Users className="size-4 text-primary" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{totalAssignedUsers}</div>
          )}
          <p className="text-muted-foreground text-xs">Memiliki hak akses</p>
        </CardContent>
      </Card>
    </div>
  );
}
