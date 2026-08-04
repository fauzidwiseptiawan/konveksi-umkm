import { addDays, format } from "date-fns";
import { id } from "date-fns/locale";
import { Shirt, ShoppingBag, Truck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const today = new Date();

const projects = [
  {
    title: "Kaos Komunitas (500 Pcs)",
    status: "Dalam Jahit",
    description: "Cotton Combed 30s + Sablon DTF",
    progress: 75,
    due: `Kirim ${format(addDays(today, 3), "d MMM", { locale: id })}`,
    icon: Shirt,
  },
  {
    title: "Seragam Kemeja Drill (120 Pcs)",
    status: "Proses Potong",
    description: "American Drill + Bordir Komputer",
    progress: 40,
    due: `Kirim ${format(addDays(today, 7), "d MMM", { locale: id })}`,
    icon: ShoppingBag,
  },
  {
    title: "Jaket Almamater (300 Pcs)",
    status: "QC & Packing",
    description: "Bahan Fleecy + Bordir Depan Belakang",
    progress: 90,
    due: `Kirim ${format(addDays(today, 1), "d MMM", { locale: id })}`,
    icon: Truck,
  },
] as const;

export function ProjectsSection() {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-medium text-xl tracking-tight">Proyek Pesanan Aktif</h2>
        <div className="flex items-center gap-2">
          <Select defaultValue="active">
            <SelectTrigger className="w-28">
              <SelectValue placeholder="Aktif" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="active">Aktif</SelectItem>
                <SelectItem value="planning">Proses DP</SelectItem>
                <SelectItem value="completed">Selesai</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            Lihat Semua
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.title} className="shadow-none">
            <CardHeader className="pb-2">
              <CardTitle>
                <div className="flex items-center gap-2 font-medium text-sm">
                  <project.icon className="size-4 text-primary" />
                  <span className="truncate">{project.title}</span>
                </div>
              </CardTitle>
              <CardAction>
                <Badge variant="outline" className="text-xs">
                  {project.status}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="line-clamp-1 text-muted-foreground text-xs">{project.description}</div>
                <div className="flex items-center gap-3">
                  <Progress value={project.progress} className="h-2" />
                  <span className="shrink-0 font-medium text-xs">{project.progress}%</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="py-2">
              <span className="text-muted-foreground text-xs font-medium">{project.due}</span>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
