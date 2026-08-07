import {
  Card,
  CardContent,
  CardFooter,
  CardHeader
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsFormSkeleton() {
  return (
    <div className="space-y-6">
      {/* Card 1: Identitas Konveksi & Logo */}
      <Card className="shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-md" />
            <Skeleton className="h-6 w-48" />
          </div>
          <Skeleton className="h-4 w-96 mt-1" />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo Box */}
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border p-4 bg-muted/30 sm:flex-row sm:items-start">
            <Skeleton className="h-20 w-20 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-2 text-center sm:text-left">
              <Skeleton className="h-4 w-36 mx-auto sm:mx-0" />
              <Skeleton className="h-3 w-72 mx-auto sm:mx-0" />
              <Skeleton className="h-8 w-32 mt-2 rounded-lg mx-auto sm:mx-0" />
            </div>
          </div>

          {/* Form Fields: General */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Rekening Pembayaran Utama */}
      <Card className="shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-md" />
            <Skeleton className="h-6 w-52" />
          </div>
          <Skeleton className="h-4 w-80 mt-1" />
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-9 w-full rounded-lg" />
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Catatan Invoice & Media Sosial */}
      <Card className="shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Skeleton className="size-5 rounded-md" />
            <Skeleton className="h-6 w-56" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end border-t border-border pt-4">
          <Skeleton className="h-9 w-48 rounded-lg" />
        </CardFooter>
      </Card>
    </div>
  );
}
