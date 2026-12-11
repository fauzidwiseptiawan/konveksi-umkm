"use client";

import { useState } from "react";
import {
  AlarmClock,
  ArrowLeft,
  Copy,
  Flag,
  Link as LinkIcon,
  Lock,
  MoreHorizontal,
  Package,
  Paperclip,
  PhoneCall,
  Pin,
  Send,
  Share2,
  Shield,
  ShoppingCart,
  Smile,
  Sparkles,
  Tag,
  Type,
  UserRound,
  XCircle,
} from "lucide-react";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent, BubbleGroup } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageAvatar, MessageContent, MessageFooter } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ChatMessageItem, ConversationItem } from "@/services/chat.service";
import { useAuthStore } from "@/stores/auth.store";

const EMOJI_LIST = ["😊", "👍", "🙏", "👕", "🎨", "📦", "✅", "🔥", "💯", "📍", "🤝", "🚀"];

const QUICK_TEMPLATES = [
  {
    label: "Salam & Sapaan",
    text: "Halo Kak! Terima kasih telah menghubungi Konveksi Jaya. Ada yang bisa kami bantu untuk kebutuhan konveksi Anda?",
  },
  {
    label: "Info Rekening DP",
    text: "Untuk konfirmasi pesanan, silakan melakukan pembayaran DP 50% ke rekening Bank Mandiri: 123-000-888-999 a.n. PT Konveksi Jaya Utama.",
  },
  {
    label: "Cek Estimasi Produksi",
    text: "Estimasi waktu pengerjaan sablon & jahit untuk kuantitas 100-500 pcs adalah 7-10 hari kerja setelah desain disetujui.",
  },
  {
    label: "Minta Detail Desain",
    text: "Boleh mohon dikirimkan mock-up / file desain vector (PDF/AI/PNG high res) beserta posisi sablonnya Kak?",
  },
];

interface ChatThreadProps {
  activeConversation: ConversationItem;
  messages: ChatMessageItem[];
  showBackButton?: boolean;
  onBack?: () => void;
  onOpenProfile?: () => void;
  onOpenForward: () => void;
  onOpenCreateOrder: () => void;
  onCloseConversation: () => void;
  onSendMessage: (content: string, isInternalNote: boolean) => void;
  onTogglePin: () => void;
  onToggleSnooze: () => void;
  onAddTag: (tag: string) => void;
  isPinned: boolean;
  tags: string[];
  className?: string;
}

export function ChatThread({
  activeConversation,
  messages,
  showBackButton,
  onBack,
  onOpenProfile,
  onOpenForward,
  onOpenCreateOrder,
  onCloseConversation,
  onSendMessage,
  onTogglePin,
  onToggleSnooze,
  onAddTag,
  isPinned,
  tags,
  className,
}: ChatThreadProps) {
  const { user } = useAuthStore();
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState<"reply" | "note">("reply");

  const customerName = activeConversation.customer?.name || "Pelanggan";
  const customerPhone =
    activeConversation.customer?.phone || activeConversation.customer?.email || "Konsultasi Konveksi";

  const getInitials = (name?: string) => {
    if (!name) return "PL";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim(), activeTab === "note");
    setInputText("");
  };

  return (
    <div className={cn("flex h-full flex-col py-3 bg-background", className)}>
      {/* Top Header Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4 px-3">
          <div className="flex items-center gap-3 min-w-0">
            {showBackButton && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="md:hidden shrink-0"
                aria-label="Kembali"
                onClick={onBack}
              >
                <ArrowLeft />
              </Button>
            )}
            <Avatar className="size-9 border border-border shrink-0 cursor-pointer" onClick={onOpenProfile}>
              <AvatarImage src={activeConversation.customer?.photoUrl || ""} />
              <AvatarFallback className="bg-slate-900 text-white font-bold text-xs">
                {getInitials(customerName)}
              </AvatarFallback>
              <AvatarBadge className="bg-green-600 dark:bg-green-800" />
            </Avatar>

            <div className="min-w-0 cursor-pointer" onClick={onOpenProfile}>
              <div className="flex items-center gap-2">
                <div className="font-bold text-sm leading-tight truncate">{customerName}</div>
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary">
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="text-muted-foreground text-xs leading-4 truncate">{customerPhone}</div>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Direct WhatsApp Call Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Telepon">
                  <PhoneCall />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 p-3 text-xs space-y-2">
                <div className="font-bold flex items-center gap-1.5">
                  <PhoneCall className="size-3.5 text-primary" /> Kontak Pelanggan
                </div>
                <div className="p-2 rounded bg-muted/40 font-mono text-[11px]">
                  {activeConversation.customer?.phone || "Belum ada nomor HP"}
                </div>
                <Button
                  size="xs"
                  className="w-full font-bold"
                  onClick={() => {
                    if (activeConversation.customer?.phone) {
                      window.open(`https://wa.me/${activeConversation.customer.phone.replace(/^0/, "62")}`, "_blank");
                    }
                  }}
                >
                  Buka WhatsApp Direct
                </Button>
              </PopoverContent>
            </Popover>

            {/* Tag Conversation */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Tag">
                  <Tag />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-2 text-xs space-y-1">
                <div className="px-2 py-1 font-bold text-muted-foreground text-[10px] uppercase">Tambah Label</div>
                {["Prioritas Tinggi", "Order Sablon", "Menunggu DP", "Sample Desain"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onAddTag(t)}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-muted font-medium transition-all text-[11px]"
                  >
                    + {t}
                  </button>
                ))}
              </PopoverContent>
            </Popover>

            {/* Snooze */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Snooze" onClick={onToggleSnooze}>
                  <AlarmClock />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Tunda Obrolan (Snooze)</TooltipContent>
            </Tooltip>

            {/* Forward Chat */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon-sm" onClick={onOpenForward} aria-label="Forward">
                  <Share2 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Forward ke Staf Lain</TooltipContent>
            </Tooltip>

            {/* Convert to Order */}
            <Button
              variant="default"
              size="sm"
              onClick={onOpenCreateOrder}
              className="h-8 font-bold text-xs bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 shadow-xs"
            >
              <Package className="mr-1.5 size-3.5" /> Order
            </Button>

            {/* More Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="Aksi lainnya">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 text-xs">
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={onOpenProfile}>
                    <UserRound className="mr-2 size-3.5" /> Profil & Order History
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onTogglePin}>
                    <Pin className="mr-2 size-3.5" /> {isPinned ? "Unpin Obrolan" : "Pin Obrolan ke Atas"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={onCloseConversation} variant="destructive">
                    <XCircle className="mr-2 size-3.5" /> Selesaikan & Tutup Obrolan
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Separator />
      </div>

      {/* Internal Forward Banner if present */}
      {activeConversation.forwards && activeConversation.forwards.length > 0 && (
        <div className="bg-indigo-500/10 border-b border-indigo-500/20 px-4 py-2 flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400">
          <span className="font-medium">
            📌 Forward Internal dari {activeConversation.forwards[0].forwardedBy?.name}: "
            {activeConversation.forwards[0].note}"
          </span>
          <Badge variant="outline" className="text-[10px]">
            Catatan Internal
          </Badge>
        </div>
      )}

      {/* Message Scroller Viewport */}
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="gap-6 px-3 py-6">
              <Marker variant="separator">
                <MarkerContent>
                  {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </MarkerContent>
              </Marker>

              {messages.map((message) => {
                const isStaff = message.senderType === "STAFF";
                const isSystem = message.senderType === "SYSTEM";
                const isInternal = message.content?.startsWith("🔒 [Catatan Internal Staf]:");

                if (isSystem || isInternal) {
                  return (
                    <div key={message.id} className="flex justify-center my-2">
                      <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-medium text-center max-w-lg shadow-xs">
                        {message.content}
                      </div>
                    </div>
                  );
                }

                const align = isStaff ? "end" : "start";
                const senderInitials = isStaff
                  ? user?.name
                    ? getInitials(user.name)
                    : "CS"
                  : getInitials(customerName);

                return (
                  <MessageScrollerItem key={message.id} messageId={String(message.id)} scrollAnchor={isStaff}>
                    <Message align={align}>
                      <MessageAvatar>
                        <Avatar className="size-7">
                          <AvatarFallback
                            className={cn(
                              "text-xs font-bold",
                              isStaff
                                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                : "bg-muted text-foreground",
                            )}
                          >
                            {senderInitials}
                          </AvatarFallback>
                        </Avatar>
                      </MessageAvatar>

                      <MessageContent>
                        <BubbleGroup>
                          <Bubble variant={isStaff ? "default" : "muted"} align={align} className="min-w-[3.5rem]">
                            <BubbleContent className="whitespace-pre-wrap break-words min-w-[3.5rem] px-3.5 py-2.5 text-xs leading-relaxed">
                              {message.content}
                              {message.referencedOrder && (
                                <div className="mt-2.5 p-2.5 rounded-xl bg-background/15 border border-background/25 flex items-center justify-between gap-3 text-left">
                                  <div className="flex items-center gap-2">
                                    <Package className="size-4 shrink-0 text-amber-400" />
                                    <span className="font-bold text-[11px]">{message.referencedOrder.orderNumber}</span>
                                  </div>
                                  <span className="font-semibold text-[11px]">
                                    Rp {Number(message.referencedOrder.totalAmount || 0).toLocaleString("id-ID")}
                                  </span>
                                </div>
                              )}
                            </BubbleContent>
                          </Bubble>
                        </BubbleGroup>
                        <MessageFooter>
                          {new Date(message.createdAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </MessageFooter>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                );
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      {/* Dual Mode Composer Tabs (Reply vs Internal Note) */}
      <div className="px-3 pt-2">
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as any)}
          className="gap-0 rounded-xl border bg-card shadow-xs"
        >
          <TabsList variant="line" className="w-full justify-between border-b px-3 h-10">
            <div className="flex items-center gap-2">
              <TabsTrigger value="reply" className="px-4 text-xs font-semibold">
                Reply
              </TabsTrigger>
              <TabsTrigger value="note" className="px-4 text-xs font-semibold flex items-center gap-1 text-amber-600">
                <Lock className="size-3" /> Internal note
              </TabsTrigger>
            </div>
            {activeTab === "note" && (
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Shield className="size-3" /> Hanya staf internal
              </span>
            )}
          </TabsList>

          <TabsContent value="reply" className="m-0">
            <ComposerForm
              placeholder="Tulis pesan balasan untuk pelanggan..."
              inputText={inputText}
              setInputText={setInputText}
              onSubmit={handleFormSubmit}
              isNote={false}
            />
          </TabsContent>
          <TabsContent value="note" className="m-0">
            <ComposerForm
              placeholder="Tulis catatan internal untuk staf lain..."
              inputText={inputText}
              setInputText={setInputText}
              onSubmit={handleFormSubmit}
              isNote={true}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ComposerForm({
  placeholder,
  inputText,
  setInputText,
  onSubmit,
  isNote,
}: {
  placeholder: string;
  inputText: string;
  setInputText: React.Dispatch<React.SetStateAction<string>>;
  onSubmit: (e: React.FormEvent) => void;
  isNote: boolean;
}) {
  return (
    <form className="w-full" onSubmit={onSubmit}>
      <InputGroup className="border-0 bg-transparent shadow-none">
        <InputGroupTextarea
          placeholder={placeholder}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSubmit(e);
            }
          }}
          className={cn(
            "min-h-16 px-3 py-2.5 text-xs ring-0 focus-visible:ring-0",
            isNote && "bg-amber-50/20 dark:bg-amber-950/20",
          )}
        />
        <InputGroupAddon align="block-end" className="px-2 pb-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                type="button"
                size="icon-sm"
                onClick={() => setInputText((prev) => `${prev} **teks tebal** `)}
              >
                <Type />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>Format Teks Tebal</TooltipContent>
          </Tooltip>

          <Popover>
            <PopoverTrigger asChild>
              <InputGroupButton type="button" size="icon-sm">
                <Smile />
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56 p-2">
              <div className="grid grid-cols-4 gap-1">
                {EMOJI_LIST.map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => setInputText((prev) => prev + emo)}
                    className="p-2 text-base hover:bg-muted rounded text-center transition-all"
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                type="button"
                size="icon-sm"
                onClick={() => setInputText((prev) => `${prev} [File Lampiran]`)}
              >
                <Paperclip />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>Lampirkan File</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                type="button"
                size="icon-sm"
                onClick={() => setInputText((prev) => `${prev} https:// `)}
              >
                <LinkIcon />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>Tautan</TooltipContent>
          </Tooltip>

          <Popover>
            <PopoverTrigger asChild>
              <InputGroupButton type="button" size="icon-sm" variant="outline">
                <Sparkles className="text-amber-500" />
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-2 space-y-1">
              <div className="px-2 py-1 font-bold text-muted-foreground text-[10px] uppercase">
                Template Balasan Cepat
              </div>
              {QUICK_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.label}
                  type="button"
                  onClick={() => setInputText(tmpl.text)}
                  className="w-full text-left p-2 rounded hover:bg-muted transition-all space-y-0.5"
                >
                  <div className="font-bold text-[11px] text-foreground">{tmpl.label}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{tmpl.text}</div>
                </button>
              ))}
            </PopoverContent>
          </Popover>

          <InputGroupButton
            type="submit"
            disabled={!inputText.trim()}
            variant="default"
            size="icon-sm"
            className={cn("ml-auto font-bold", isNote && "bg-amber-500 hover:bg-amber-600 text-white")}
          >
            {isNote ? <Lock className="size-3.5" /> : <Send className="size-3.5" />}
            <span className="sr-only">Send</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
