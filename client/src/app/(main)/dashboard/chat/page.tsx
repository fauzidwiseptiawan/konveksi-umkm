"use client";

import { type CSSProperties, useEffect, useState } from "react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsLg } from "@/hooks/use-lg";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { chatSocketService } from "@/services/chat-socket.service";
import { type ChatMessageItem, type ConversationItem, chatService } from "@/services/chat.service";

import { ChatConversationList } from "./_components/chat-conversation-list";
import { ChatProfileDetails } from "./_components/chat-profile-details";
import { ChatThread } from "./_components/chat-thread";
import { ForwardSheet } from "./_components/forward-sheet";
import { CreateOrderFromChatSheet } from "./_components/create-order-sheet";

export default function StaffChatDashboardPage() {
  const { accessToken } = useAuthStore();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConversation, setActiveConversation] = useState<ConversationItem | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "OPEN" | "SNOOZED" | "CLOSED">("ALL");

  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  const [snoozedIds, setSnoozedIds] = useState<Set<string>>(new Set());
  const [tagsMap, setTagsMap] = useState<Record<string, string[]>>({});

  const [showProfile, setShowProfile] = useState(false);
  const [showThread, setShowThread] = useState(false);

  // Sheets state
  const [isForwardOpen, setIsForwardOpen] = useState(false);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);

  const isLg = useIsLg();
  const isMobile = useIsMobile();

  // Fetch Conversations List from NestJS API
  const fetchConversations = async () => {
    try {
      const res = await chatService.getConversations();
      const list = res.data || [];
      setConversations(list);
      if (list.length > 0 && !activeConversation) {
        setActiveConversation(list[0]);
      }
    } catch (err) {
      console.error("Failed to fetch conversations:", err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch Active Conversation Messages
  useEffect(() => {
    const convId = activeConversation?.id;
    if (!convId) return;

    async function fetchMessages(targetId: string) {
      try {
        const res = await chatService.getMessages(targetId);
        setMessages(res.data || []);
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    }
    fetchMessages(convId);
  }, [activeConversation?.id]);

  // Socket Connection Setup
  useEffect(() => {
    if (!accessToken || !activeConversation?.id) return;

    const socket = chatSocketService.connect(accessToken || "");
    chatSocketService.joinConversation(activeConversation.id);

    const handleNewMessage = (data: { message: ChatMessageItem }) => {
      setMessages((prev) => [...prev, data.message]);
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
      chatSocketService.leaveConversation(activeConversation.id);
    };
  }, [accessToken, activeConversation?.id]);

  const handleSendMessage = (content: string, isInternalNote: boolean) => {
    if (!activeConversation?.id) return;

    if (isInternalNote) {
      const noteMsg: ChatMessageItem = {
        id: `note-${Date.now()}`,
        senderType: "SYSTEM",
        content: `🔒 [Catatan Internal Staf]: ${content}`,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, noteMsg]);
      return;
    }

    chatSocketService.sendMessage(activeConversation.id, content);
  };

  const handleTogglePin = (convId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(convId)) next.delete(convId);
      else next.add(convId);
      return next;
    });
  };

  const handleToggleSnooze = (convId: string) => {
    setSnoozedIds((prev) => {
      const next = new Set(prev);
      if (next.has(convId)) next.delete(convId);
      else next.add(convId);
      return next;
    });
  };

  const handleAddTag = (convId: string, tag: string) => {
    setTagsMap((prev) => {
      const existing = prev[convId] || [];
      if (existing.includes(tag)) return prev;
      return { ...prev, [convId]: [...existing, tag] };
    });
  };

  const handleCloseConversation = async () => {
    if (!activeConversation?.id) return;
    try {
      await chatService.closeConversation(activeConversation.id);
      fetchConversations();
    } catch (err) {
      console.error("Failed to close conversation:", err);
    }
  };

  return (
    <>
      <div
        className="grid h-[calc(100vh-6rem)] min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden shadow-sm transition-[grid-template-columns] duration-300 ease-out *:min-h-0 *:min-w-0 md:grid-cols-[22.5rem_minmax(0,1fr)] md:*:first:border-r lg:grid-cols-[22.5rem_minmax(0,1fr)_var(--profile-width)] rounded-2xl border border-border/80 bg-card"
        style={
          {
            "--profile-width": showProfile ? "20rem" : "0rem",
          } as CSSProperties
        }
      >
        {/* Column 1: Conversations List */}
        <ChatConversationList
          conversations={conversations}
          selectedId={activeConversation?.id || null}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onSelectConversation={(conv) => {
            setActiveConversation(conv);
            setShowThread(true);
          }}
          pinnedIds={pinnedIds}
          snoozedIds={snoozedIds}
          tagsMap={tagsMap}
          onTogglePin={handleTogglePin}
          className={cn(
            "transition-transform duration-300 ease-out will-change-transform max-md:col-start-1 max-md:row-start-1",
            showThread && "max-md:pointer-events-none max-md:-translate-x-full",
          )}
        />

        {/* Column 2: Chat Thread Stream */}
        {activeConversation ? (
          <ChatThread
            activeConversation={activeConversation}
            messages={messages}
            showBackButton={isMobile}
            onBack={() => setShowThread(false)}
            onOpenProfile={() => setShowProfile((prev) => !prev)}
            onOpenForward={() => setIsForwardOpen(true)}
            onOpenCreateOrder={() => setIsCreateOrderOpen(true)}
            onCloseConversation={handleCloseConversation}
            onSendMessage={handleSendMessage}
            onTogglePin={() => handleTogglePin(activeConversation.id)}
            onToggleSnooze={() => handleToggleSnooze(activeConversation.id)}
            onAddTag={(tag) => handleAddTag(activeConversation.id, tag)}
            isPinned={pinnedIds.has(activeConversation.id)}
            tags={tagsMap[activeConversation.id] || []}
            className={cn(
              "transition-transform duration-300 ease-out will-change-transform max-md:col-start-1 max-md:row-start-1",
              showThread ? "max-md:translate-x-0" : "max-md:pointer-events-none max-md:translate-x-full",
            )}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 text-muted-foreground">
            Pilih obrolan pelanggan untuk memulai.
          </div>
        )}

        {/* Column 3: Desktop Customer Profile Details */}
        <div
          aria-hidden={!showProfile}
          className={cn(
            "hidden overflow-hidden border-l border-border/80 transition-colors duration-300 lg:block",
            !showProfile && "pointer-events-none border-l-transparent",
          )}
        >
          <div
            className={cn(
              "h-full w-80 transition-[opacity,transform] duration-300 ease-out",
              showProfile ? "translate-x-0 opacity-100" : "translate-x-full opacity-0",
            )}
          >
            <ChatProfileDetails
              customer={activeConversation?.customer}
              tags={activeConversation?.id ? tagsMap[activeConversation.id] || [] : []}
              onClose={() => setShowProfile(false)}
            />
          </div>
        </div>
      </div>

      {/* Tablet/Mobile Profile Sheet */}
      {!isLg && (
        <Sheet open={showProfile} onOpenChange={setShowProfile}>
          <SheetContent side="right" className="w-80 p-0" showCloseButton={false}>
            <SheetTitle className="sr-only">Profil Pelanggan</SheetTitle>
            <SheetDescription className="sr-only">Detail kontak dan riwayat order pelanggan</SheetDescription>
            <ChatProfileDetails
              customer={activeConversation?.customer}
              tags={activeConversation?.id ? tagsMap[activeConversation.id] || [] : []}
              onClose={() => setShowProfile(false)}
            />
          </SheetContent>
        </Sheet>
      )}

      {/* Action Sheets */}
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
    </>
  );
}
