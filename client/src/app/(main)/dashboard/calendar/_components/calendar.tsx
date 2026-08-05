"use client";

import { EventCalendarViews } from "@/components/calendar/event-calendar-views";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOrders } from "@/hooks/queries/use-order-queries";
import type { Order } from "@/types/entities/order.types";
import { useCalendarController } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import listPlugin from "@fullcalendar/react/list";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import {
  differenceInCalendarDays,
  endOfMonth,
  format,
  startOfMonth,
} from "date-fns";
import {
  AlertTriangle,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Factory,
  Loader2,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  X,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

import { EventDetailSheet } from "./event-detail-sheet";
import { mapOrdersToCalendarEvents } from "./events-mapper";

const views = [
  { key: "dayGridMonth", label: "Bulan" },
  { key: "timeGridWeek", label: "Minggu" },
  { key: "timeGridDay", label: "Hari" },
  { key: "listMonth", label: "Agenda" },
];

const plugins = [
  dayGridPlugin,
  timeGridPlugin,
  listPlugin,
  interactionPlugin,
  multiMonthPlugin,
];

interface CalendarFilterState {
  searchQuery: string;
  category: string;
  status: string;
}

export function Calendar() {
  const router = useRouter();
  const controller = useCalendarController();
  const [eventCount, setEventCount] = React.useState(0);
  const [filters, setFilters] = React.useState<CalendarFilterState>({
    searchQuery: "",
    category: "all",
    status: "all",
  });

  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const [dateInfo, setDateInfo] = React.useState(() => {
    const now = new Date();
    return {
      title: format(now, "MMMM yyyy"),
      days: differenceInCalendarDays(endOfMonth(now), startOfMonth(now)) + 1,
    };
  });

  const { data: orders = [], isLoading } = useOrders({ limit: 100 });

  const calendarEvents = React.useMemo(() => {
    return mapOrdersToCalendarEvents(
      orders,
      filters.category,
      filters.searchQuery,
      filters.status,
    );
  }, [orders, filters]);

  const isFiltered =
    filters.searchQuery !== "" ||
    filters.category !== "all" ||
    filters.status !== "all";

  const renderEventContent = (eventInfo: any) => {
    const type = eventInfo.event.extendedProps?.type;

    return (
      <div className="flex items-center gap-1.5 overflow-hidden truncate px-1 w-full">
        {/* Render icon sesuai tipe */}
        {type === "deadline" && <Package className="size-3 shrink-0" />}
        {type === "ordered" && <ShoppingCart className="size-3 shrink-0" />}
        {type === "production" && <Settings className="size-3 shrink-0" />}

        {/* Teks Judul Event */}
        <span className="truncate text-[11px] font-medium leading-tight">
          {eventInfo.event.title}
        </span>
      </div>
    );
  };

  const handleEventClick = (info: any) => {
    const orderData = info.event.extendedProps?.order;
    if (orderData) {
      setSelectedOrder(orderData);
      setDialogOpen(true);
    }
  };

  // Handle klik pada tanggal kalender => navigasi ke /dashboard/invoice/create?deadline=YYYY-MM-DD&mode=create
  const handleDateClick = (info: any) => {
    const clickedDate = format(new Date(info.dateStr), "yyyy-MM-dd");
    router.push(
      `/dashboard/invoice/create?deadline=${clickedDate}&mode=create`,
    );
  };

  // KPI metrics
  const metrics = React.useMemo(() => {
    const now = new Date();
    let overdue = 0;
    let urgent = 0;
    let activeProduction = 0;
    orders.forEach((order) => {
      if (order.status === "IN_PRODUCTION" || order.status === "QC") {
        activeProduction++;
      }
      if (
        order.deadline &&
        !["DELIVERED", "CANCELLED"].includes(order.status)
      ) {
        const deadlineDate = new Date(order.deadline);
        const diffDays =
          (deadlineDate.getTime() - now.getTime()) / (1000 * 3600 * 24);
        if (diffDays < 0) overdue++;
        else if (diffDays <= 3) urgent++;
      }
    });
    return { totalOrders: orders.length, overdue, urgent, activeProduction };
  }, [orders]);

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarCheck className="size-5 text-primary" />
            Jadwal & Kalender Produksi
          </h1>
          <p className="text-xs text-muted-foreground">
            Pantau deadline, jadwal pesanan, dan progress produksi secara
            visual.
          </p>
        </div>
        <Button
          size="sm"
          asChild
          className="gap-1.5 rounded-xl self-start sm:self-auto"
        >
          <Link href="/dashboard/invoice/create?mode=create">
            <Plus className="size-3.5" />
            Buat Pesanan Baru
          </Link>
        </Button>
      </div>

      {/* 2. KPI Cards */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl shadow-xs border">
          <CardContent className="flex items-center gap-3 p-3.5">
            <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <CalendarCheck className="size-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Total Order
              </p>
              <p className="text-xl font-bold">{metrics.totalOrders}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-xs border">
          <CardContent className="flex items-center gap-3 p-3.5">
            <div className="grid size-9 place-items-center rounded-lg bg-amber-500/10 text-amber-600">
              <Clock className="size-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Deadline ≤ 3 Hari
              </p>
              <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
                {metrics.urgent}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-xs border">
          <CardContent className="flex items-center gap-3 p-3.5">
            <div className="grid size-9 place-items-center rounded-lg bg-destructive/10 text-destructive">
              <AlertTriangle className="size-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Overdue
              </p>
              <p className="text-xl font-bold text-destructive">
                {metrics.overdue}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-xs border">
          <CardContent className="flex items-center gap-3 p-3.5">
            <div className="grid size-9 place-items-center rounded-lg bg-blue-500/10 text-blue-600">
              <Factory className="size-4" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Aktif Produksi
              </p>
              <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {metrics.activeProduction}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Filter Toolbar */}
      <div className="rounded-2xl border bg-card p-3 shadow-2xs flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari customer atau No. Order..."
            value={filters.searchQuery}
            onChange={(e) =>
              setFilters({ ...filters, searchQuery: e.target.value })
            }
            className="h-9 pl-8 pr-8 text-xs rounded-xl border-border/80"
          />
          {filters.searchQuery && (
            <button
              type="button"
              onClick={() => setFilters({ ...filters, searchQuery: "" })}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
            Tampilkan:
          </span>
          {[
            { key: "all", label: "Semua", icon: null },
            { key: "deadline", label: "Deadline", icon: Package },
            { key: "ordered", label: "Order Masuk", icon: ShoppingCart },
            { key: "production", label: "Produksi", icon: Settings },
          ].map((item) => {
            // Simpan komponen icon ke dalam variabel berhuruf kapital agar bisa dirender sebagai JSX
            const Icon = item.icon;

            return (
              <Badge
                key={item.key}
                variant={filters.category === item.key ? "default" : "outline"}
                className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] py-1 px-2.5 rounded-lg hover:opacity-80 transition-opacity"
                onClick={() => setFilters({ ...filters, category: item.key })}
              >
                {/* Render icon hanya jika properti icon ada isinya */}
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{item.label}</span>
              </Badge>
            );
          })}
          <Select
            value={filters.status}
            onValueChange={(val) => setFilters({ ...filters, status: val })}
          >
            <SelectTrigger className="h-9 text-xs w-36 rounded-xl bg-background border-border/80">
              <SelectValue placeholder="Semua Status" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Dikonfirmasi</SelectItem>
              <SelectItem value="DESIGN">Approval Desain</SelectItem>
              <SelectItem value="IN_PRODUCTION">Dalam Produksi</SelectItem>
              <SelectItem value="QC">QC Check</SelectItem>
              <SelectItem value="READY">Siap Kirim</SelectItem>
              <SelectItem value="DELIVERED">Terkirim</SelectItem>
            </SelectContent>
          </Select>

          {isFiltered && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setFilters({ searchQuery: "", category: "all", status: "all" })
              }
              className="h-9 px-3 text-xs gap-1.5 rounded-xl border-dashed hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* 4. Calendar View */}
      <div className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs">
        {/* Calendar Toolbar */}
        <div className="flex flex-col gap-3 border-b bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-base text-foreground">
              {dateInfo.title}
            </span>
            {isLoading && (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            )}
            <span className="text-xs text-muted-foreground">
              ({eventCount} jadwal tampil)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ButtonGroup>
              <Button
                size="icon"
                variant="outline"
                className="size-9 rounded-l-xl"
                onClick={() => controller.prev()}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="h-9 text-xs px-3"
                onClick={() => controller.today()}
              >
                Hari Ini
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="size-9 rounded-r-xl"
                onClick={() => controller.next()}
              >
                <ChevronRight className="size-4" />
              </Button>
            </ButtonGroup>

            <Select
              value={controller.view?.type ?? views[0].key}
              onValueChange={(value) => controller.changeView(value)}
            >
              <SelectTrigger className="h-9 w-28 text-xs rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup>
                  {views.map((v) => (
                    <SelectItem key={v.key} value={v.key}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {/* Klik tanggal => Buat Pesanan dengan deadline otomatis terisi */}
            <div className="hidden sm:flex items-center text-[10px] text-muted-foreground bg-muted/60 rounded-lg px-2.5 py-1.5 border border-dashed">
              💡 Klik tanggal di kalender untuk buat pesanan
            </div>
          </div>
        </div>

        {/* FullCalendar */}
        <EventCalendarViews
          controller={controller}
          initialView={views[0].key}
          plugins={[...plugins]}
          popoverCloseContent={() => (
            <XIcon className="size-5 text-muted-foreground group-hover:text-foreground" />
          )}
          events={calendarEvents}
          nowIndicator
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          eventContent={renderEventContent}
          datesSet={(info) => {
            setDateInfo({
              title: info.view.title,
              days: differenceInCalendarDays(
                info.view.currentEnd,
                info.view.currentStart,
              ),
            });
            setEventCount(
              calendarEvents.filter((event) => {
                const start = new Date(event.start);
                return start >= info.start && start < info.end;
              }).length,
            );
          }}
        />
      </div>

      {/* 5. Sheet Detail Event */}
      <EventDetailSheet
        order={selectedOrder}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
