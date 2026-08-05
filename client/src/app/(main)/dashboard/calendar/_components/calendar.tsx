"use client";

import * as React from "react";

import { useCalendarController } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import listPlugin from "@fullcalendar/react/list";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import { differenceInCalendarDays, endOfMonth, format, startOfMonth } from "date-fns";
import { ChevronLeft, ChevronRight, Loader2, Plus, XIcon } from "lucide-react";
import Link from "next/link";

import { EventCalendarViews } from "@/components/calendar/event-calendar-views";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrders } from "@/hooks/queries/use-order-queries";
import type { Order } from "@/types/entities/order.types";

import { CalendarKpiCards } from "./calendar-kpi-cards";
import { CalendarSidebarFilter, type CalendarFilterState } from "./calendar-sidebar-filter";
import { EventDetailDialog } from "./event-detail-dialog";
import { mapOrdersToCalendarEvents } from "./events-mapper";

const views = [
  { key: "dayGridMonth", label: "Bulan" },
  { key: "timeGridWeek", label: "Minggu" },
  { key: "timeGridDay", label: "Hari" },
  { key: "listMonth", label: "Agenda" },
];

const plugins = [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin, multiMonthPlugin];

export function Calendar() {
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

  // Fetch real data from backend NestJS API
  const { data: orders = [], isLoading } = useOrders({ limit: 100 });

  // Map backend orders to FullCalendar events based on filters
  const calendarEvents = React.useMemo(() => {
    return mapOrdersToCalendarEvents(
      orders,
      filters.category,
      filters.searchQuery,
      filters.status
    );
  }, [orders, filters]);

  const title = dateInfo.title;
  const days = dateInfo.days;

  const handleEventClick = (info: any) => {
    const orderData = info.event.extendedProps?.order;
    if (orderData) {
      setSelectedOrder(orderData);
      setDialogOpen(true);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Header KPI Cards */}
      <CalendarKpiCards orders={orders} />

      {/* 2. Filter & Controls Bar */}
      <div className="grid gap-4 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <CalendarSidebarFilter filters={filters} onFilterChange={setFilters} />
        </div>

        <div className="lg:col-span-3 flex flex-col overflow-hidden rounded-md border bg-card">
          <div className="flex flex-col gap-3 border-b bg-sidebar p-3 text-sidebar-foreground sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 shrink-0 flex-col gap-1">
              <div className="flex items-center gap-2 font-medium text-base leading-none">
                {title}
                {isLoading && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
              </div>
              <p className="text-muted-foreground text-xs">
                {days} hari - {eventCount} jadwal pada tampilan ini
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ButtonGroup>
                <Button size="icon" variant="outline" onClick={() => controller.prev()}>
                  <ChevronLeft />
                </Button>
                <Button variant="outline" onClick={() => controller.today()}>
                  Hari Ini
                </Button>
                <Button size="icon" variant="outline" onClick={() => controller.next()}>
                  <ChevronRight />
                </Button>
              </ButtonGroup>

              <Select
                value={controller.view?.type ?? views[0].key}
                onValueChange={(value) => {
                  controller.changeView(value);
                }}
              >
                <SelectTrigger className="w-28 text-xs">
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

              <Button size="sm" asChild>
                <Link href="/dashboard/crm">
                  <Plus className="size-3.5 mr-1" />
                  Buat Pesanan
                </Link>
              </Button>
            </div>
          </div>

          <EventCalendarViews
            controller={controller}
            initialView={views[0].key}
            plugins={[...plugins]}
            popoverCloseContent={() => <XIcon className="size-5 text-muted-foreground group-hover:text-foreground" />}
            events={calendarEvents}
            nowIndicator
            eventClick={handleEventClick}
            datesSet={(info) => {
              setDateInfo({
                title: info.view.title,
                days: differenceInCalendarDays(info.view.currentEnd, info.view.currentStart),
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
      </div>

      {/* 3. Dialog Detail Event */}
      <EventDetailDialog
        order={selectedOrder}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
