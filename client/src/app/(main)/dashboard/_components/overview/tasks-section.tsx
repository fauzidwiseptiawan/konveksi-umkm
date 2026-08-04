"use client";

import * as React from "react";

import { Calendar1, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Task = {
  title: string;
  tag: string;
  time: string;
  checked: boolean;
};

const tasks: Task[] = [
  { title: "Pemotongan bahan Cotton Combed 30s (150 Pcs)", tag: "Potong", time: "09:00 WIB", checked: true },
  { title: "Sablon DTF orderan Jaket Komunitas", tag: "Sablon", time: "11:00 WIB", checked: false },
  { title: "Penjahitan sampel Seragam Polos", tag: "Jahit", time: "13:30 WIB", checked: false },
  { title: "QC & Packing Jersey Futsal Tim A", tag: "Packing", time: "15:00 WIB", checked: false },
  { title: "Kirim Faktur & Konfirmasi Pembayaran DP", tag: "Faktur", time: "16:30 WIB", checked: false },
];

export function TasksSection() {
  const [items, setItems] = React.useState(tasks);

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-medium text-xl tracking-tight">Tugas Produksi Hari Ini</h2>
        <div className="flex items-center gap-2">
          <Select defaultValue="today">
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Hari Ini" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="today">Hari Ini</SelectItem>
                <SelectItem value="tomorrow">Besok</SelectItem>
                <SelectItem value="this-week">Minggu Ini</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button size="sm" className="gap-1">
            <Plus className="size-4" />
            Tugas Baru
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-background shadow-xs">
        <div className="divide-y">
          {items.map((task) => (
            <div key={task.title} className="flex items-center gap-3 p-4">
              <Checkbox
                checked={task.checked}
                aria-label={task.title}
                onCheckedChange={(checked) => {
                  setItems((current) =>
                    current.map((item) => (item.title === task.title ? { ...item, checked: checked === true } : item)),
                  );
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`text-sm ${task.checked ? "line-through text-muted-foreground" : "text-foreground font-medium"}`}
                    >
                      {task.title}
                    </span>
                    <Badge variant="outline" className="px-2.5 py-0.5 text-xs font-normal">
                      {task.tag}
                    </Badge>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-muted-foreground text-xs">
                    <span>{task.time}</span>
                    <Calendar1 className="size-3.5" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
