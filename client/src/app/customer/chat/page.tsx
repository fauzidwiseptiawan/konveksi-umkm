"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Loader2, MessageSquare, Package, Paperclip, Send, Smile, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";
import { apiClient } from "@/services/api-client";
import { chatSocketService } from "@/services/chat-socket.service";

const EMOJI_LIST = ["😊", "👍", "🙏", "👕", "🎨", "📦", "✅", "🔥", "💯", "📍", "🤝", "🚀"];

interface Message {
  id: string;
  senderType: "STAFF" | "CUSTOMER" | "SYSTEM";
  senderId?: string;
  content: string;
  createdAt: string;
  referencedOrder?: {
    id: string;
    orderNumber: string;
    totalAmount: number;
  };
}

interface Conversation {
  id: string;
  status: string;
  assignedStaff?: {
    id: string;
    name: string;
    avatarUrl?: string;
    chatStatus?: string;
  };
}

export default function CustomerChatPage() {
  const { accessToken, customer } = useCustomerAuthStore();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    async function initChat() {
      try {
        const res = await apiClient<any>("/me/conversation/messages");
        const payload = res.data || res;
        setConversation(payload.conversation);
        setMessages(payload.messages?.data || payload.messages || []);
        setTimeout(() => scrollToBottom(false), 50);
      } catch (err) {
        console.error("Failed to fetch customer conversation:", err);
      } finally {
        setIsLoading(false);
      }
    }
    initChat();
  }, []);

  // Socket Connection Setup
  useEffect(() => {
    if (!accessToken || !conversation?.id) return;

    const socket = chatSocketService.connect(accessToken);
    chatSocketService.joinConversation(conversation.id);

    const handleNewMessage = (data: { message: Message }) => {
      setMessages((prev) => [...prev, data.message]);
      scrollToBottom();
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
      chatSocketService.leaveConversation(conversation.id);
    };
  }, [accessToken, conversation?.id]);

  const handleScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    const isUp = scrollHeight - scrollTop - clientHeight > 150;
    setShowScrollBottom(isUp);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !conversation?.id) return;

    chatSocketService.sendMessage(conversation.id, inputText.trim());
    setInputText("");
  };

  return (
    <TooltipProvider>
      <div className="h-[calc(100vh-7.5rem)] flex flex-col rounded-2xl border border-border/80 bg-card shadow-lg overflow-hidden">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="size-10 border border-border shadow-xs">
                <AvatarImage src={conversation?.assignedStaff?.avatarUrl || ""} />
                <AvatarFallback className="bg-slate-900 text-white font-bold text-xs">
                  {conversation?.assignedStaff?.name
                    ? conversation.assignedStaff.name.substring(0, 2).toUpperCase()
                    : "CS"}
                </AvatarFallback>
              </Avatar>
              <span className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-500 border-2 border-background" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-sm text-foreground">
                  {conversation?.assignedStaff?.name || "Layanan Staf CS (Live)"}
                </h2>
                <Badge
                  variant={conversation?.status === "ASSIGNED" ? "default" : "secondary"}
                  className="text-[10px] font-bold"
                >
                  {conversation?.status === "ASSIGNED" ? "Tersambung CS" : "Dalam Antrian"}
                </Badge>
              </div>
              <span className="text-[11px] text-muted-foreground block">
                Konsultasi produk, estimasi harga sablon, sampel bahan, & status pesanan
              </span>
            </div>
          </div>
        </div>

        {/* Messages Timeline */}
        <div
          ref={messagesContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-950/40 relative"
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 text-muted-foreground space-y-3">
              <div className="p-4 rounded-full bg-muted/40 border border-border/60">
                <MessageSquare className="size-10 text-muted-foreground" />
              </div>
              <p className="font-bold text-base text-foreground">Mulai Percakapan Baru</p>
              <p className="text-xs max-w-sm leading-relaxed">
                Kirim pesan pertama Anda untuk berkonsultasi langsung dengan tim CS kami mengenai pesanan konveksi Anda.
              </p>
            </div>
          ) : (
            <>
              {/* Centered Date Separator */}
              <div className="flex items-center justify-center my-4">
                <span className="px-3 py-1 rounded-full bg-muted/60 text-muted-foreground text-[11px] font-semibold">
                  {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>

              {messages.map((msg) => {
                const isCustomer = msg.senderType === "CUSTOMER";
                const isSystem = msg.senderType === "SYSTEM";

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-3">
                      <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-medium text-center max-w-lg shadow-xs">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[75%] ${isCustomer ? "ml-auto flex-row-reverse" : "mr-auto flex-row"}`}
                  >
                    <Avatar className="size-8 shrink-0 mt-0.5 shadow-xs">
                      <AvatarFallback
                        className={
                          isCustomer
                            ? "bg-slate-900 text-white font-bold text-[10px]"
                            : "bg-slate-200 text-slate-900 font-bold text-[10px]"
                        }
                      >
                        {isCustomer ? (customer?.name ? customer.name.substring(0, 2).toUpperCase() : "ME") : "CS"}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`space-y-1 ${isCustomer ? "items-end text-right" : "items-start text-left"}`}>
                      <div
                        className={`p-4 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isCustomer
                            ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded-tr-xs"
                            : "bg-slate-100 dark:bg-slate-800/80 text-foreground rounded-tl-xs"
                        }`}
                      >
                        {msg.content}

                        {/* Order Reference Card */}
                        {msg.referencedOrder && (
                          <div className="mt-3 p-3 rounded-xl bg-background/15 border border-background/25 flex items-center justify-between gap-3 text-left">
                            <div className="flex items-center gap-2">
                              <Package className="size-4 shrink-0 text-amber-400" />
                              <span className="font-bold text-[11px]">{msg.referencedOrder.orderNumber}</span>
                            </div>
                            <span className="font-semibold text-[11px]">
                              Rp {Number(msg.referencedOrder.totalAmount || 0).toLocaleString("id-ID")}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground px-1 block">
                        {new Date(msg.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </>
          )}
          <div ref={messagesEndRef} />

          {/* Floating Scroll to Bottom Arrow */}
          {showScrollBottom && (
            <Button
              variant="secondary"
              size="icon-xs"
              onClick={() => scrollToBottom()}
              className="absolute bottom-6 right-6 shadow-md rounded-full size-8 bg-card border border-border"
            >
              <ArrowDown className="size-4 text-foreground" />
            </Button>
          )}
        </div>

        {/* Input Form Toolbar */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-card space-y-3">
          <textarea
            placeholder="Tulis pesan untuk Staf CS Konveksi..."
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
            className="w-full p-3 text-xs rounded-xl border border-border/80 bg-background focus:border-foreground outline-none resize-none"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Smile className="size-4" />
                  </Button>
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
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setInputText((prev) => `${prev} [File Lampiran]`)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Paperclip className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Lampirkan File / Mockup Desain</TooltipContent>
              </Tooltip>
            </div>

            <Button
              type="submit"
              disabled={!inputText.trim()}
              className="bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 font-bold text-xs px-5 h-9 rounded-xl shadow-xs"
            >
              <Send className="mr-1.5 size-3.5" /> Kirim Pesan
            </Button>
          </div>
        </form>
      </div>
    </TooltipProvider>
  );
}
