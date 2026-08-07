"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shirt, Mail, Lock, User, Phone, Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/auth/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Pendaftaran gagal");
      }

      setSuccess("Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi akun.");
      setTimeout(() => {
        router.push("/customer/login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat pendaftaran");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-slate-50 dark:bg-slate-950">
      <Card className="w-full max-w-md shadow-xl border-border/80">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20">
            <Shirt className="size-6" />
          </div>
          <CardTitle className="text-2xl font-black tracking-tight">Daftar Akun Pelanggan</CardTitle>
          <CardDescription className="text-xs">
            Buat akun mandiri untuk memesan produk konveksi & berkonsultasi langsung
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-medium border border-destructive/20">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-medium border border-emerald-500/20">
                {success}
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nama Lengkap</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Budi Santoso"
                  className="pl-9 h-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Alamat Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="budi@example.com"
                  className="pl-9 h-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nomor WhatsApp / HP</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="08123456789"
                  className="pl-9 h-10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Kata Sandi</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Minimal 6 karakter"
                  className="pl-9 h-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-10 font-bold" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="size-4 animate-spin mr-2" />
              ) : (
                <UserPlus className="size-4 mr-2" />
              )}
              Daftar Akun Baru
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground">
            Sudah memiliki akun?{" "}
            <Link href="/customer/login" className="font-semibold text-primary hover:underline">
              Masuk Di Sini
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
