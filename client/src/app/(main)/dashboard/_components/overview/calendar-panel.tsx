"use client";

import * as React from "react";

import { Calendar } from "@/components/ui/calendar";

export function CalendarPanel() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  return (
    <div className="rounded-xl border bg-card p-3 shadow-none">
      <Calendar mode="single" selected={date} onSelect={setDate} className="w-full" />
    </div>
  );
}
