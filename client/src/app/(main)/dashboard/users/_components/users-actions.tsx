"use client";

import { useState } from "react";
import { MoreHorizontal, Edit, Trash2, Shield, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteUser } from "@/hooks/queries/use-user-queries";
import { usePermissions } from "@/hooks/use-permissions";
import type { UserItem } from "@/types/user.types";

interface UsersActionsProps {
  user: UserItem;
  onEdit: (user: UserItem) => void;
}

export function UsersActions({ user, onEdit }: UsersActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteUserMutation = useDeleteUser();
  const { hasPermission } = usePermissions();

  const canManage = hasPermission("user.manage");

  const handleDelete = () => {
    deleteUserMutation.mutate(user.id, {
      onSuccess: () => {
        toast.success(`Pengguna ${user.name} berhasil dihapus.`);
        setShowDeleteDialog(false);
      },
      onError: (err: any) => {
        toast.error(err?.message || "Gagal menghapus pengguna.");
      },
    });
  };

  if (!canManage) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <MoreHorizontal className="size-4" />
            <span className="sr-only">Buka Menu Actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={() => onEdit(user)}>
            <Edit className="mr-2 size-4" />
            Edit Pengguna
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 className="mr-2 size-4" />
            Hapus Pengguna
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pengguna {user.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini akan menghapus akun pengguna {user.email} secara permanen. Pengguna tidak akan dapat login lagi ke sistem konveksi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteUserMutation.isPending}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={deleteUserMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteUserMutation.isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 size-4" />
              )}
              Hapus Akun
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
