"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";
import type { UserProfile } from "@/types/auth.types";
import {
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface ProfileHeaderProps {
  user: UserProfile | null;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  if (!user) return null;

  const roleName = user.roles?.[0]?.name || "Pengguna";
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 sm:p-6 shadow-2xs">
      {/* Subtle Accent Line */}
      <div className="absolute top-0 right-0 left-0 h-1 bg-primary/80" />

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pt-1">
        {/* Minimalist Enterprise Avatar */}
        <div className="relative shrink-0">
          <Avatar className="h-20 w-20 sm:h-24 sm:w-24 rounded-full border-2 border-background ring-1 ring-border/80 shadow-2xs">
            <AvatarImage
              src={user.avatarUrl || undefined}
              alt={user.name}
              className="object-cover"
            />
            <AvatarFallback className="rounded-full bg-muted text-foreground text-xl font-bold">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>

          {/* Simple Status Dot */}
          <span
            className={`absolute bottom-0 right-0 size-4 rounded-full border-2 border-background ${
              user.isActive ? "bg-emerald-500" : "bg-muted-foreground"
            }`}
            title={user.isActive ? "Akun Aktif" : "Akun Nonaktif"}
          />
        </div>

        {/* User Info Details */}
        <div className="flex-1 text-center sm:text-left space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {user.name}
            </h1>
            <Badge
              variant="outline"
              className="gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
            >
              <ShieldCheck className="size-3 text-primary" />
              {roleName}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground sm:justify-start">
            <div className="flex items-center gap-1.5">
              <Mail className="size-3.5 text-muted-foreground shrink-0" />
              <span className="text-foreground">{user.email}</span>
              {user.emailVerifiedAt ? (
                <span title="Email Terverifikasi">
                  <CheckCircle2 className="size-3.5 text-emerald-500" />
                </span>
              ) : (
                <span title="Email Belum Terverifikasi">
                  <XCircle className="size-3.5 text-amber-500" />
                </span>
              )}
            </div>

            {user.phoneNumber && (
              <div className="flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground shrink-0" />
                <span>{user.phoneNumber}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-muted-foreground shrink-0" />
              <span>Bergabung {memberSince}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
