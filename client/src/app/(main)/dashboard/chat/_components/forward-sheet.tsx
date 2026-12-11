"use client";

import { useEffect, useState } from "react";
import { Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { chatService } from "@/services/chat.service";
import { userService } from "@/services/user.service";
import type { UserItem } from "@/types/user.types";

interface ForwardSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: string;
  messageId?: string;
  onSuccess?: () => void;
}

export function ForwardSheet({ open, onOpenChange, conversationId, messageId, onSuccess }: ForwardSheetProps) {
  const [staffList, setStaffList] = useState<UserItem[]>([]);
  const [toStaffId, setToStaffId] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);

  useEffect(() => {
    async function fetchStaff() {
      if (!open) return;
      setIsLoadingStaff(true);
      try {
        const res = await chatService.getAvailableStaff();
        const list = res.data || res || [];
        setStaffList(list as any);
      } catch (err) {
        console.error("Failed to load staff list:", err);
      } finally {
        setIsLoadingStaff(false);
      }
    }
    fetchStaff();
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toStaffId) return;

    setIsSubmitting(true);
    try {
      await chatService.createForward(conversationId, {
        messageId,
        toStaffId,
        note,
      });

      onOpenChange(false);
      setNote("");
      setToStaffId("");
      onSuccess?.();
    } catch (err) {
      console.error("Failed to forward chat context:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0">
        <form onSubmit={handleSubmit} className="flex flex-col h-full w-full">
          {/* ZONA 1: FIXED HEADER */}
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="text-lg font-bold flex items-center gap-2">
              <Share2 className="size-5 text-primary" />
              Forward Konteks Chat (Catatan Internal)
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Teruskan pesan atau konteks obrolan ini ke staf lain (misal Tim Desain atau Admin Gudang) sebagai catatan
              internal. Pelanggan **tidak akan melihat** catatan ini.
            </SheetDescription>
          </SheetHeader>

          {/* ZONA 2: SCROLLABLE BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Staf Tujuan Forward</Label>
              <Select value={toStaffId} onValueChange={setToStaffId}>
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder={isLoadingStaff ? "Memuat staf..." : "Pilih staf tujuan..."} />
                </SelectTrigger>
                <SelectContent>
                  {staffList.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </SelectItem>
                  ))}
                  {staffList.length === 0 && <SelectItem value="staff-default">Tim Staf Internal</SelectItem>}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Catatan Internal Staf</Label>
              <Textarea
                placeholder="Misal: Tolong bantu cek ketersediaan stok bahan Combed 30s hitam untuk 100 pcs..."
                className="min-h-[120px] text-xs"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          {/* ZONA 3: FIXED FOOTER */}
          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || !toStaffId}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Kirim Forward Internal
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
