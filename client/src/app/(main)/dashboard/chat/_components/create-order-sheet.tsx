"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api-client";
import { chatService } from "@/services/chat.service";
import { Loader2, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";

interface CreateOrderFromChatSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: string;
  customerName?: string;
  messageId?: string;
  onSuccess?: () => void;
}

export function CreateOrderFromChatSheet({
  open,
  onOpenChange,
  conversationId,
  customerName,
  messageId,
  onSuccess,
}: CreateOrderFromChatSheetProps) {
  const [products, setProducts] = useState<
    Array<{ id: string; name: string; price: number }>
  >([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("50");
  const [sablonTechnique, setSablonTechnique] = useState("DTF Digital");
  const [colorCount, setColorCount] = useState("4");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await apiClient<any>("/products");
        const list = res.data || res.data?.data || [];
        setProducts(list);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    }
    if (open) fetchProducts();
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;

    setIsSubmitting(true);
    try {
      await chatService.createOrderFromChat(conversationId, {
        messageId,
        productId,
        quantity: Number(quantity),
        sablonTechnique,
        colorCount: Number(colorCount),
        notes,
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      console.error("Failed to create order from chat:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0 lg:max-w-xl"
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full w-full">
          {/* ZONA 1: FIXED HEADER */}
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="text-lg font-bold flex items-center gap-2">
              <ShoppingCart className="size-5 text-primary" />
              Jadikan Order Resmi dari Chat
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Konversi kesepakatan obrolan dengan pelanggan **
              {customerName || "Pelanggan"}** menjadi pesanan resmi tanpa keluar
              dari panel chat.
            </SheetDescription>
          </SheetHeader>

          {/* ZONA 2: SCROLLABLE BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Pilih Produk Konveksi
              </Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder="Pilih produk..." />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} - Rp{" "}
                      {Number(p.price || 0).toLocaleString("id-ID")}/pcs
                    </SelectItem>
                  ))}
                  {products.length === 0 && (
                    <SelectItem value="default-prod-1">
                      Kaos Combed 30s Custom Sablon
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Jumlah Pesanan (Pcs)
                </Label>
                <Input
                  type="number"
                  className="h-10 text-xs"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Teknik Sablon</Label>
                <Select
                  value={sablonTechnique}
                  onValueChange={setSablonTechnique}
                >
                  <SelectTrigger className="h-10 text-xs">
                    <SelectValue placeholder="Teknik sablon..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DTF Digital">
                      DTF Digital Print
                    </SelectItem>
                    <SelectItem value="Plastisol">Sablon Plastisol</SelectItem>
                    <SelectItem value="Rubber Manual">
                      Sablon Rubber Manual
                    </SelectItem>
                    <SelectItem value="Bordir Komputer">
                      Bordir Komputer
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Jumlah Warna Sablon
              </Label>
              <Input
                type="number"
                className="h-10 text-xs"
                value={colorCount}
                onChange={(e) => setColorCount(e.target.value)}
                min="1"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Catatan Khusus Pesanan
              </Label>
              <Textarea
                placeholder="Misal: Warna kaos hitam 50 pcs (M: 20, L: 20, XL: 10), posisi cetak dada depan A3..."
                className="min-h-25 text-xs"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* ZONA 3: FIXED FOOTER */}
          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting || !productId}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Terbitkan Order & Broadcast ke Chat
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
