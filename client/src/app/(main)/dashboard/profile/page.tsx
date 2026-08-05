"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProfile } from "@/hooks/queries/use-auth-queries";
import { KeyRound, User } from "lucide-react";
import { ChangePasswordForm } from "./_components/change-password-form";
import { ProfileHeader } from "./_components/profile-header";
import { ProfileInfoForm } from "./_components/profile-info-form";

export default function ProfilePage() {
  const { data: user, isLoading } = useProfile();

  if (isLoading) {
    return (
      <div className="container mx-auto space-y-6 p-6">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profil Saya
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola informasi personal, pasfoto profil, dan pengaturan kata sandi
          akun Anda.
        </p>
      </div>

      {/* Profile Header */}
      <ProfileHeader user={user || null} />

      {/* Tabbed Forms */}
      <Tabs defaultValue="info" className="w-full space-y-4">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="info" className="gap-2">
            <User className="size-4" />
            Informasi Pribadi
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <KeyRound className="size-4" />
            Keamanan & Sandi
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-4">
          <ProfileInfoForm user={user || null} />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <ChangePasswordForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}
