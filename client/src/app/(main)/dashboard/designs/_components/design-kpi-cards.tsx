"use client";

import { CheckCircle2, Clock, Palette } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Design } from "@/types/entities/design.types";

interface DesignKpiCardsProps {
  designs: Design[];
  isLoading?: boolean;
  isFetching?: boolean;
}

export function DesignKpiCards({
  designs,
  isLoading,
  isFetching,
}: DesignKpiCardsProps) {
  const total = designs.length;
  const approved = designs.filter((d) => d.status === "APPROVED").length;
  const pending = designs.filter((d) => d.status === "IN_REVIEW" || d.status === "DRAFT").length;

  const showSkeleton = isLoading || isFetching;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Total Draft Desain
          </CardTitle>
          <Palette className="size-4 text-primary" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{total}</div>
          )}
          <p className="text-muted-foreground text-xs">Artwork & mockup terdaftar</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Menunggu Review
          </CardTitle>
          <Clock className="size-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{pending}</div>
          )}
          <p className="text-muted-foreground text-xs">Perlu verifikasi pelanggan</p>
        </CardContent>
      </Card>

      <Card className="shadow-none rounded-2xl border border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-medium text-muted-foreground text-sm">
            Desain Disetujui (ACC)
          </CardTitle>
          <CheckCircle2 className="size-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          {showSkeleton ? (
            <Skeleton className="h-8 w-16 rounded-md my-0.5" />
          ) : (
            <div className="font-bold text-2xl">{approved}</div>
          )}
          <p className="text-muted-foreground text-xs">Siap masuk alur jahit</p>
        </CardContent>
      </Card>
    </div>
  );
}
