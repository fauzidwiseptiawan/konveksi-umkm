"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { getInitials } from "@/lib/utils";
import type { UserItem } from "@/types/user.types";
import { Calendar, Mail, Phone, ShieldCheck } from "lucide-react";
import { UsersActions } from "./users-actions";

interface UsersGridCardProps {
  user: UserItem;
  onEdit: (user: UserItem) => void;
}

export function UsersGridCard({ user, onEdit }: UsersGridCardProps) {
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

  return (
    <Card className="flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-xs transition-shadow">
      <CardHeader className="p-4 flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 rounded-full border border-border">
            <AvatarImage src={user.avatarUrl || undefined} alt={user.name} />
            <AvatarFallback className="text-sm font-bold">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-sm text-foreground line-clamp-1">
              {user.name}
            </h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Mail className="size-3 shrink-0" />
              <span className="truncate max-w-40">{user.email}</span>
            </div>
          </div>
        </div>

        <UsersActions user={user} onEdit={onEdit} />
      </CardHeader>

      <CardContent className="px-4 py-2 space-y-3">
        <div className="flex flex-wrap gap-1">
          {user.roles?.map((role) => (
            <Badge
              key={role.id}
              variant="secondary"
              className="gap-1 text-[11px] font-medium"
            >
              <ShieldCheck className="size-3 text-primary" />
              {role.name}
            </Badge>
          ))}
        </div>

        {user.phoneNumber && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone className="size-3 text-primary shrink-0" />
            <span>{user.phoneNumber}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="px-4 py-3 bg-muted/20 border-t border-border flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Calendar className="size-3" />
          <span>Dibuat {memberSince}</span>
        </div>

        {user.isActive ? (
          <Badge
            variant="outline"
            className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px]"
          >
            Aktif
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="bg-muted text-muted-foreground text-[10px]"
          >
            Non-Aktif
          </Badge>
        )}
      </CardFooter>
    </Card>
  );
}
