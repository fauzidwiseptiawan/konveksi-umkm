"use client";

import { useState } from "react";
import { ChevronDown, PanelRightClose, PanelRightOpen, Pin, Search, X } from "lucide-react";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useSidebar } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ConversationItem } from "@/services/chat.service";

interface ChatConversationListProps {
  conversations: ConversationItem[];
  selectedId: string | null;
  statusFilter: "ALL" | "OPEN" | "SNOOZED" | "CLOSED";
  onStatusFilterChange: (status: "ALL" | "OPEN" | "SNOOZED" | "CLOSED") => void;
  onSelectConversation: (conversation: ConversationItem) => void;
  pinnedIds: Set<string>;
  snoozedIds: Set<string>;
  tagsMap: Record<string, string[]>;
  onTogglePin: (id: string, e?: React.MouseEvent) => void;
  className?: string;
}

export function ChatConversationList({
  conversations,
  selectedId,
  statusFilter,
  onStatusFilterChange,
  onSelectConversation,
  pinnedIds,
  snoozedIds,
  tagsMap,
  onTogglePin,
  className,
}: ChatConversationListProps) {
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [search, setSearch] = useState("");

  const getInitials = (name?: string) => {
    if (!name) return "PL";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  // Filter conversations
  const filtered = conversations.filter((c) => {
    const nameMatch = c.customer?.name?.toLowerCase().includes(search.toLowerCase());
    const msgMatch = c.messages?.[0]?.content?.toLowerCase().includes(search.toLowerCase());
    const matchesSearch = nameMatch || msgMatch;

    const isClosed = c.status === "CLOSED";
    const isSnoozed = snoozedIds.has(c.id);

    if (statusFilter === "OPEN") return matchesSearch && !isClosed && !isSnoozed;
    if (statusFilter === "SNOOZED") return matchesSearch && isSnoozed;
    if (statusFilter === "CLOSED") return matchesSearch && isClosed;

    return matchesSearch;
  });

  const pinnedList = filtered.filter((c) => pinnedIds.has(c.id));
  const regularList = filtered.filter((c) => !pinnedIds.has(c.id));

  const openCount = conversations.filter((c) => c.status !== "CLOSED" && !snoozedIds.has(c.id)).length;
  const snoozedCount = snoozedIds.size;
  const closedCount = conversations.filter((c) => c.status === "CLOSED").length;

  return (
    <div className={cn("flex h-full flex-col gap-3 pt-3 bg-card border-r border-border/80", className)}>
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-4 px-3 py-0.5">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleSidebar}
            className="[&_svg]:transition-transform [&_svg]:duration-300"
          >
            {isCollapsed ? <PanelRightClose /> : <PanelRightOpen />}
          </Button>
          <Separator orientation="vertical" className="mr-1.5 h-4" />
          <h1 className="font-bold text-xl leading-none tracking-tight">Inbox</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs font-semibold">
            {conversations.length} Chat
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Tabs Filter Bar */}
      <div className="px-2">
        <Tabs
          value={statusFilter.toLowerCase()}
          onValueChange={(val) => onStatusFilterChange(val.toUpperCase() as any)}
        >
          <TabsList
            variant="line"
            className="w-full justify-start border-b px-0 **:data-[slot=tabs-trigger]:border-x-0"
          >
            <TabsTrigger value="all" className="px-2.5 text-xs">
              All <span className="text-muted-foreground text-[11px] ml-1">({conversations.length})</span>
            </TabsTrigger>
            <TabsTrigger value="open" className="px-2.5 text-xs">
              Open <span className="text-muted-foreground text-[11px] ml-1">({openCount})</span>
            </TabsTrigger>
            <TabsTrigger value="snoozed" className="px-2.5 text-xs">
              Snoozed <span className="text-muted-foreground text-[11px] ml-1">({snoozedCount})</span>
            </TabsTrigger>
            <TabsTrigger value="closed" className="px-2.5 text-xs">
              Closed <span className="text-muted-foreground text-[11px] ml-1">({closedCount})</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Search Bar */}
      <div className="px-3 relative">
        <Search className="absolute left-5 top-2.5 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Cari obrolan..."
          className="pl-8 h-8 text-xs bg-muted/30 border-border/60"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-5 top-2.5 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {/* Conversation Items List */}
      <div className="flex min-h-0 flex-1 flex-col">
        <ScrollArea type="hover" className="h-full min-h-0 flex-1 overflow-hidden">
          <div className="flex flex-col gap-3 px-2 pb-3">
            {/* Pinned Section */}
            {pinnedList.length > 0 && (
              <Collapsible defaultOpen>
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-1 px-3 py-1.5 font-bold text-amber-500 text-[11px] uppercase tracking-wider hover:text-amber-600 [&[data-state=open]>svg]:rotate-180">
                  <span className="flex items-center gap-1.5">
                    <Pin className="size-3 fill-amber-500" /> Pinned ({pinnedList.length})
                  </span>
                  <ChevronDown className="size-3 transition-transform" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="flex flex-col gap-1 pt-1">
                    {pinnedList.map((conv) => (
                      <ConversationItemButton
                        key={conv.id}
                        conv={conv}
                        isSelected={selectedId === conv.id}
                        isPinned={true}
                        isSnoozed={snoozedIds.has(conv.id)}
                        tags={tagsMap[conv.id] || []}
                        getInitials={getInitials}
                        onSelect={() => onSelectConversation(conv)}
                        onTogglePin={(e) => onTogglePin(conv.id, e)}
                      />
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Regular Conversations Section */}
            {regularList.length > 0 && (
              <Collapsible defaultOpen>
                {pinnedList.length > 0 && (
                  <CollapsibleTrigger className="flex w-full items-center justify-between gap-1 px-3 py-1.5 font-bold text-muted-foreground text-[11px] uppercase tracking-wider hover:text-foreground [&[data-state=open]>svg]:rotate-180">
                    <span>Percakapan ({regularList.length})</span>
                    <ChevronDown className="size-3 transition-transform" />
                  </CollapsibleTrigger>
                )}
                <CollapsibleContent>
                  <div className="flex flex-col gap-1 pt-1">
                    {regularList.map((conv) => (
                      <ConversationItemButton
                        key={conv.id}
                        conv={conv}
                        isSelected={selectedId === conv.id}
                        isPinned={false}
                        isSnoozed={snoozedIds.has(conv.id)}
                        tags={tagsMap[conv.id] || []}
                        getInitials={getInitials}
                        onSelect={() => onSelectConversation(conv)}
                        onTogglePin={(e) => onTogglePin(conv.id, e)}
                      />
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-10 text-muted-foreground text-xs p-4">
                Tidak ada percakapan dalam kategori ini.
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

function ConversationItemButton({
  conv,
  isSelected,
  isPinned,
  isSnoozed,
  tags,
  getInitials,
  onSelect,
  onTogglePin,
}: {
  conv: ConversationItem;
  isSelected: boolean;
  isPinned: boolean;
  isSnoozed: boolean;
  tags: string[];
  getInitials: (name?: string) => string;
  onSelect: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
}) {
  const lastMsg = conv.messages?.[0];
  const timeLabel = lastMsg?.createdAt
    ? new Date(lastMsg.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    : "Just now";

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        "w-full overflow-hidden rounded-xl px-3 py-2.5 text-left ring-inset transition-colors relative group cursor-pointer select-none",
        isSelected ? "bg-muted ring-1 ring-border font-medium" : "hover:bg-muted/75",
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Avatar className="shrink-0">
          <AvatarImage src={conv.customer?.photoUrl || ""} />
          <AvatarFallback className={cn("text-xs font-bold text-foreground", isSelected && "bg-background/80")}>
            {getInitials(conv.customer?.name)}
          </AvatarFallback>
          <AvatarBadge className="bg-green-600 dark:bg-green-800" />
        </Avatar>

        <div className="w-0 flex-1 overflow-hidden">
          <div className="flex w-full items-center justify-between gap-2">
            <div className="truncate font-bold text-sm leading-5">{conv.customer?.name || "Pelanggan"}</div>
            <span className="text-nowrap text-muted-foreground text-[11px] leading-5">{timeLabel}</span>
          </div>

          <div className="truncate font-semibold text-foreground/90 text-xs leading-4">
            {conv.customer?.phone || "Inquiry Konveksi"}
          </div>

          <div className="truncate text-muted-foreground text-xs leading-4 mt-0.5">
            {lastMsg?.content || "Obrolan baru..."}
          </div>

          <div className="flex items-center gap-1.5 pt-1.5">
            <Badge
              variant={conv.status === "ASSIGNED" ? "default" : conv.status === "QUEUED" ? "secondary" : "outline"}
              className="text-[9px] px-1.5 py-0 font-bold"
            >
              {conv.status}
            </Badge>
            {isSnoozed && (
              <Badge variant="outline" className="text-[9px] px-1 py-0 text-amber-600 border-amber-400">
                Snoozed
              </Badge>
            )}
            {tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-[9px] px-1.5 py-0 bg-primary/10 text-primary">
                {t}
              </Badge>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(e);
          }}
          className={cn(
            "absolute right-2 top-2 p-1 rounded hover:bg-muted text-muted-foreground transition-all z-10",
            isPinned ? "opacity-100 text-amber-500" : "opacity-0 group-hover:opacity-100",
          )}
        >
          <Pin className={cn("size-3.5", isPinned && "fill-amber-500")} />
        </button>
      </div>
    </div>
  );
}
