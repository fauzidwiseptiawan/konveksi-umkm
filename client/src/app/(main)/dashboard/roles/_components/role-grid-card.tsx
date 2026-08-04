"use client";

import { Shield, ShieldCheck, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Role } from "@/types/entities/role.types";

import { RoleActions } from "./role-actions";

interface RoleGridCardProps {
  role: Role;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
}

export function RoleGridCard({
  role,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: RoleGridCardProps) {
  const isSystem = ["SUPER_ADMIN", "ADMIN"].includes(role.code.toUpperCase());
  const permCount = role.permissions?.length ?? 0;
  const userCount = role._count?.users ?? 0;

  const modulesSet = new Set(role.permissions?.map((p) => p.module));
  const moduleList = Array.from(modulesSet).slice(0, 3);
  const remainingModulesCount = Math.max(0, modulesSet.size - 3);

  return (
    <Card
      className={`group relative overflow-hidden shadow-none rounded-2xl border transition-all duration-300 hover:border-primary/40 hover:shadow-md ${
        isSystem
          ? "border-primary/30 bg-primary/5"
          : "border-border/50 bg-card"
      }`}
    >
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-105">
            <Shield className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
                {role.name}
              </span>
              {isSystem && (
                <Badge
                  variant="secondary"
                  className="px-1.5 py-0 text-[10px] font-medium rounded-full bg-primary/15 text-primary"
                >
                  Sistem
                </Badge>
              )}
            </div>
            <code className="font-mono text-[11px] text-muted-foreground/80">
              {role.code}
            </code>
          </div>
        </div>

        <RoleActions
          role={role}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed min-h-9">
          {role.description || "Tidak ada deskripsi rinci untuk role ini."}
        </p>

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-border/40 bg-muted/30 p-2.5">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-primary" />
            <div className="flex flex-col">
              <span className="font-semibold text-foreground text-xs">
                {userCount} Staf
              </span>
              <span className="text-[10px] text-muted-foreground">Pengguna</span>
            </div>
          </div>
          <div className="flex items-center gap-2 border-l border-border/30 pl-2.5">
            <ShieldCheck className="size-4 text-emerald-500" />
            <div className="flex flex-col">
              <span className="font-semibold text-foreground text-xs">
                {permCount} Izin
              </span>
              <span className="text-[10px] text-muted-foreground">Hak Akses</span>
            </div>
          </div>
        </div>

        {moduleList.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {moduleList.map((m) => (
              <Badge
                key={m}
                variant="outline"
                className="text-[10px] font-normal rounded-md uppercase bg-background"
              >
                {m}
              </Badge>
            ))}
            {remainingModulesCount > 0 && (
              <span className="text-[10px] text-muted-foreground font-medium">
                +{remainingModulesCount} modul
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
