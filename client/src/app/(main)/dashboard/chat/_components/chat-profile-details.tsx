"use client";

import {
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  Link as LinkIcon,
  Mail,
  MapPin,
  MoreHorizontal,
  Package,
  Phone,
  PhoneCall,
  Tag,
  UserRound,
  X,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ConversationCustomer } from "@/services/chat.service";

interface ChatProfileDetailsProps {
  customer?: ConversationCustomer;
  tags?: string[];
  onClose?: () => void;
}

export function ChatProfileDetails({ customer, tags = [], onClose }: ChatProfileDetailsProps) {
  const customerName = customer?.name || "Pelanggan";
  const customerEmail = customer?.email || "Belum ada email";
  const customerPhone = customer?.phone || "Belum ada nomor HP";

  const getInitials = (name?: string) => {
    if (!name) return "PL";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-4 bg-card border-l border-border/80 text-xs">
      <div className="flex items-start gap-3">
        <Avatar className="size-12 shrink-0 border border-border shadow-xs">
          <AvatarImage src={customer?.photoUrl || ""} />
          <AvatarFallback className="bg-slate-900 text-white font-bold text-sm">
            {getInitials(customerName)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="truncate font-bold text-sm leading-tight text-foreground">{customerName}</div>
          <div className="truncate text-muted-foreground text-xs">{customerEmail}</div>
        </div>

        <Button variant="ghost" size="icon-sm" aria-label="Tutup profil" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex gap-1.5 justify-between">
        <Button
          size="xs"
          variant="outline"
          className="flex-1"
          onClick={() => window.open(`mailto:${customerEmail}`, "_blank")}
        >
          <Mail className="size-3.5 mr-1" /> Email
        </Button>
        <Button
          size="xs"
          variant="outline"
          className="flex-1 font-bold"
          onClick={() => {
            if (customerPhone) {
              window.open(`https://wa.me/${customerPhone.replace(/^0/, "62")}`, "_blank");
            }
          }}
        >
          <PhoneCall className="size-3.5 mr-1 text-emerald-500" /> WhatsApp
        </Button>
      </div>

      <Tabs defaultValue="details">
        <TabsList variant="line" className="w-full justify-between border-b px-0 **:data-[slot=tabs-trigger]:flex-1">
          <TabsTrigger value="details" className="text-xs">
            Details
          </TabsTrigger>
          <TabsTrigger value="files" className="text-xs">
            Files
          </TabsTrigger>
          <TabsTrigger value="activity" className="text-xs">
            Activity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="pt-3 space-y-4">
          <div className="flex flex-col gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Email</span>
              <span className="ml-auto truncate font-medium">{customerEmail}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">No HP / WA</span>
              <span className="ml-auto truncate font-mono font-medium">{customerPhone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Kategori</span>
              <span className="ml-auto truncate font-medium">Pelanggan Konveksi</span>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-3 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
              <span className="text-muted-foreground">Status Pelanggan</span>
              <Badge variant="secondary" className="ml-auto text-[10px] font-bold">
                Aktif (Verified)
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Terdaftar Sejak</span>
              <span className="ml-auto truncate font-medium">2026</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="text-muted-foreground">Lokasi Pengiriman</span>
              <span className="ml-auto truncate font-medium">Indonesia</span>
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <Tag className="size-3.5 text-muted-foreground" />
              <span>Label & Tag Obrolan</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {tags.length > 0 ? (
                tags.map((t) => (
                  <Badge key={t} variant="outline" className="text-[10px]">
                    {t}
                  </Badge>
                ))
              ) : (
                <span className="text-muted-foreground text-[11px]">Belum ada label disematkan.</span>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="files" className="pt-3 text-center text-muted-foreground text-xs py-6">
          Belum ada file / mock-up desain diunggah dalam percakapan ini.
        </TabsContent>

        <TabsContent value="activity" className="pt-3 space-y-2 text-xs">
          <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-primary" />
              <div>
                <div className="font-bold text-[11px]">Pesanan Konveksi</div>
                <div className="text-[10px] text-muted-foreground">Riwayat order aktif</div>
              </div>
            </div>
            <Badge variant="outline" className="text-[10px]">
              Active
            </Badge>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
