"use client";

import { useEffect, useState, useRef } from "react";
import {
  Send,
  MessageSquare,
  Search,
  Filter,
  Share2,
  ShoppingCart,
  CheckCircle2,
  XCircle,
  Loader2,
  Package,
  User,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth.store";
import { chatSocketService } from "@/services/chat-socket.service";
import { ForwardSheet } from "./_components/forward-sheet";
import { CreateOrderFromChatSheet } from "./_components/create-order-sheet";

interface Conversation {
  id: string;
  status: string;
  customer?: {
    id: string;
    name: string;
    phone: string;
    email?: string;
    photoUrl?: string;
  };
  assignedStaff?: {
    id: string;
    name: string;
  };
  messages?: Message[];
  forwards?: Array<{
    id: string;
    note?: string;
    forwardedBy?: { name: string };
  }>;
}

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

export default function StaffChatDashboardPage() {
  const { accessToken, user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);

  // Sheets state
  const [isForwardOpen, setIsForwardOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch Conversations List
  const fetchConversations = async () => {
    try {
      const res = await fetch("http://localhost:5000/conversations");
      if (res.ok) {
        const json = await res.json();
        const list = json.data || json.data?.data || [];
        setConversations(list);
        if (list.length > 0 && !activeConversation) {
          setActiveConversation(list[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch Active Conversation Messages
  useEffect(() => {
    const convId = activeConversation?.id;
    if (!convId) return;

    async function fetchMessages() {
      try {
        const res = await fetch(`http://localhost:5000/conversations/${convId}/messages`);
        if (res.ok) {
          const json = await res.json();
          setMessages(json.data || json.data?.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    }
    fetchMessages();
  }, [activeConversation?.id]);

  // Socket Connection Setup
  useEffect(() => {
    if (!accessToken || !activeConversation?.id) return;

    const socket = chatSocketService.connect(accessToken);
    chatSocketService.joinConversation(activeConversation.id);

    const handleNewMessage = (data: { message: Message }) => {
      setMessages((prev) => [...prev, data.message]);
      scrollToBottom();
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
      chatSocketService.leaveConversation(activeConversation.id);
    };
  }, [accessToken, activeConversation?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversation?.id) return;

    chatSocketService.sendMessage(activeConversation.id, inputText.trim());
    setInputText("");
  };

  const handleCloseConversation = async () => {
    if (!activeConversation?.id) return;
    try {
      const res = await fetch(`http://localhost:5000/conversations/${activeConversation.id}/close`, {
        method: "PATCH",
      });
      if (res.ok) {
        fetchConversations();
      }
    } catch (err) {
      console.error("Failed to close conversation:", err);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const matchesSearch = c.customer?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col md:flex-row gap-4 rounded-2xl overflow-hidden">
      {/* Conversations List Sidebar */}
      <div className="w-full md:w-80 lg:w-96 flex flex-col border border-border/80 rounded-2xl bg-card shadow-sm overflow-hidden shrink-0">
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <MessageSquare className="size-5 text-primary" /> Chat CS Pelanggan
            </h2>
            <Badge variant="outline" className="text-xs">
              {conversations.length} Active
            </Badge>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama pelanggan..."
              className="pl-9 h-9 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {["ALL", "ASSIGNED", "QUEUED", "CLOSED"].map((st) => (
              <Button
                key={st}
                variant={statusFilter === st ? "default" : "outline"}
                size="xs"
                onClick={() => setStatusFilter(st)}
                className="text-[11px] h-7 px-2.5"
              >
                {st}
              </Button>
            ))}
          </div>
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-border/40">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-xs p-4">
              Tidak ada obrolan ditemukan.
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = activeConversation?.id === conv.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversation(conv)}
                  className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                    isSelected ? "bg-primary/10 border-l-4 border-l-primary" : "hover:bg-muted/40"
                  }`}
                >
                  <Avatar className="size-10 shrink-0">
                    <AvatarImage src={conv.customer?.photoUrl || ""} />
                    <AvatarFallback className="bg-primary/20 text-primary font-bold text-xs">
                      {conv.customer?.name ? conv.customer.name.substring(0, 2).toUpperCase() : "PL"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs truncate">{conv.customer?.name || "Pelanggan"}</span>
                      <Badge
                        variant={conv.status === "ASSIGNED" ? "default" : conv.status === "QUEUED" ? "secondary" : "outline"}
                        className="text-[9px] px-1.5 py-0"
                      >
                        {conv.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-1">
                      {conv.messages?.[0]?.content || "Obrolan dimulai..."}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Conversation Stream */}
      <div className="flex-1 flex flex-col border border-border/80 rounded-2xl bg-card shadow-sm overflow-hidden min-w-0">
        {activeConversation ? (
          <>
            {/* Conversation Header */}
            <div className="p-4 border-b border-border bg-card/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar className="size-10 border border-border">
                  <AvatarImage src={activeConversation.customer?.photoUrl || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                    {activeConversation.customer?.name ? activeConversation.customer.name.substring(0, 2).toUpperCase() : "PL"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-sm leading-tight">
                    {activeConversation.customer?.name || "Pelanggan"}
                  </h3>
                  <span className="text-[11px] text-muted-foreground block">
                    {activeConversation.customer?.phone || activeConversation.customer?.email || "No contact info"}
                  </span>
                </div>
              </div>

              {/* CS Action Buttons */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsForwardOpen(true)}
                  className="h-8 text-xs font-semibold"
                >
                  <Share2 className="mr-1.5 size-3.5 text-indigo-500" /> Forward Staf
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setIsCreateOrderOpen(true)}
                  className="h-8 text-xs font-semibold shadow-xs"
                >
                  <ShoppingCart className="mr-1.5 size-3.5" /> Jadikan Order
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCloseConversation}
                  className="h-8 text-xs text-muted-foreground hover:text-destructive"
                  title="Selesaikan & Tutup Obrolan"
                >
                  <XCircle className="size-4" />
                </Button>
              </div>
            </div>

            {/* Internal Forward Banner if present */}
            {activeConversation.forwards && activeConversation.forwards.length > 0 && (
              <div className="bg-indigo-500/10 border-b border-indigo-500/20 p-2.5 px-4 flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400">
                <span className="font-medium">
                  📌 Forward Internal dari {activeConversation.forwards[0].forwardedBy?.name}: "{activeConversation.forwards[0].note}"
                </span>
                <Badge variant="outline" className="text-[10px]">Catatan Internal</Badge>
              </div>
            )}

            {/* Messages Timeline */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/40">
              {messages.map((msg) => {
                const isStaff = msg.senderType === "STAFF";
                const isSystem = msg.senderType === "SYSTEM";

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-2">
                      <div className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold text-center max-w-md shadow-xs">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 max-w-[80%] ${
                      isStaff ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
                    }`}
                  >
                    <Avatar className="size-7 shrink-0 mt-1">
                      <AvatarFallback className={isStaff ? "bg-primary text-primary-foreground text-[10px]" : "bg-muted text-foreground text-[10px]"}>
                        {isStaff ? "CS" : "PL"}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`space-y-1 ${isStaff ? "items-end" : "items-start"}`}>
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isStaff
                            ? "bg-primary text-primary-foreground rounded-tr-none"
                            : "bg-card border border-border/80 text-foreground rounded-tl-none"
                        }`}
                      >
                        {msg.content}

                        {/* Order Reference Card */}
                        {msg.referencedOrder && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-background/20 border border-background/30 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <Package className="size-4 shrink-0" />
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
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-card flex items-center gap-2">
              <Input
                placeholder="Balas pesan pelanggan..."
                className="h-10 text-xs flex-1"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <Button type="submit" size="sm" className="h-10 font-bold px-4">
                <Send className="size-4 mr-1.5" /> Balas CS
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-muted-foreground space-y-2">
            <MessageSquare className="size-12" />
            <p className="font-bold text-base">Pilih Percakapan Pelanggan</p>
            <p className="text-xs">Klik salah satu obrolan di daftar sebelah kiri untuk membalas pesan.</p>
          </div>
        )}
      </div>

      {/* Sheets */}
      {activeConversation && (
        <>
          <ForwardSheet
            open={isForwardOpen}
            onOpenChange={setIsForwardOpen}
            conversationId={activeConversation.id}
            onSuccess={() => fetchConversations()}
          />

          <CreateOrderFromChatSheet
            open={isCreateOrderOpen}
            onOpenChange={setIsCreateOrderOpen}
            conversationId={activeConversation.id}
            customerName={activeConversation.customer?.name}
            onSuccess={() => fetchConversations()}
          />
        </>
      )}
    </div>
  );
}
