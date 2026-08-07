"use client";

import { useEffect, useState, useRef } from "react";
import { Send, MessageSquare, Shirt, Loader2, Package, Check, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";
import { chatSocketService } from "@/services/chat-socket.service";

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

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    async function initChat() {
      try {
        const res = await fetch("http://localhost:5000/me/conversation/messages");
        if (res.ok) {
          const json = await res.json();
          setConversation(json.conversation);
          setMessages(json.messages?.data || []);
        }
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

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !conversation?.id) return;

    chatSocketService.sendMessage(conversation.id, inputText.trim());
    setInputText("");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col rounded-2xl border border-border/80 bg-card shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-card/60 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar className="size-10 border border-primary/20">
            <AvatarImage src={conversation?.assignedStaff?.avatarUrl || ""} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
              {conversation?.assignedStaff?.name ? conversation.assignedStaff.name.substring(0, 2).toUpperCase() : "CS"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">
                {conversation?.assignedStaff?.name || "Staf CS (Antrian)"}
              </span>
              <Badge
                variant={conversation?.status === "ASSIGNED" ? "default" : "secondary"}
                className="text-[10px]"
              >
                {conversation?.status === "ASSIGNED" ? "Tersambung CS" : "Dalam Antrian"}
              </Badge>
            </div>
            <span className="text-[11px] text-muted-foreground block mt-0.5">
              Obrolan langsung soal produk, harga sablon, & revisi desain
            </span>
          </div>
        </div>
      </div>

      {/* Messages Timeline */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40 dark:bg-slate-950/40">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12 text-muted-foreground space-y-2">
            <div className="p-3 rounded-full bg-primary/10 text-primary">
              <MessageSquare className="size-8" />
            </div>
            <p className="font-bold text-sm">Mulai Percakapan Baru</p>
            <p className="text-xs max-w-xs">
              Kirim pesan pertama Anda untuk terhubung otomatis dengan Staf CS kami.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isCustomer = msg.senderType === "CUSTOMER";
            const isSystem = msg.senderType === "SYSTEM";

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center my-2">
                  <div className="px-3 py-1.5 rounded-full bg-muted/80 text-muted-foreground text-[11px] font-medium border border-border/50 shadow-xs text-center max-w-md">
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[80%] ${
                  isCustomer ? "ml-auto flex-row-reverse" : "mr-auto flex-row"
                }`}
              >
                <Avatar className="size-7 shrink-0 mt-1">
                  <AvatarFallback className={isCustomer ? "bg-primary text-primary-foreground text-[10px]" : "bg-muted text-foreground text-[10px]"}>
                    {isCustomer ? "ME" : "CS"}
                  </AvatarFallback>
                </Avatar>
                <div className={`space-y-1 ${isCustomer ? "items-end" : "items-start"}`}>
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                      isCustomer
                        ? "bg-primary text-primary-foreground rounded-tr-none"
                        : "bg-card border border-border/80 text-foreground rounded-tl-none"
                    }`}
                  >
                    {msg.content}

                    {/* Order Reference Card if present */}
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
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-card flex items-center gap-2">
        <Input
          placeholder="Ketik pesan untuk Staf CS..."
          className="h-10 text-xs flex-1"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <Button type="submit" size="sm" className="h-10 font-bold px-4">
          <Send className="size-4 mr-1.5" /> Kirim
        </Button>
      </form>
    </div>
  );
}
