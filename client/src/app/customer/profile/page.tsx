"use client";

import { useState } from "react";
import { User, Mail, Phone, MapPin, Save, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";

export default function CustomerProfilePage() {
  const { customer, setCustomer } = useCustomerAuthStore();
  const [name, setName] = useState(customer?.name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [address, setAddress] = useState(customer?.address || "");
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg("");

    try {
      const res = await fetch("http://localhost:5000/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      });

      if (res.ok) {
        const updated = await res.json();
        setCustomer(updated);
        setSuccessMsg("Profil berhasil diperbarui!");
      }
    } catch (err) {
      console.error("Failed to update customer profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-black tracking-tight">Profil Saya</h2>
        <p className="text-xs text-muted-foreground">Kelola informasi pribadi dan alamat pengiriman pesanan Anda</p>
      </div>

      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold">Informasi Akun</CardTitle>
          <CardDescription className="text-xs">Pastikan nomor telepon & alamat pengiriman sudah benar</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 text-xs font-semibold flex items-center gap-2 border border-emerald-500/20">
                <CheckCircle2 className="size-4" /> {successMsg}
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nama Lengkap</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="text"
                  className="pl-9 h-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Alamat Email (Tetap)</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="email"
                  className="pl-9 h-10 bg-muted/40 cursor-not-allowed"
                  value={customer?.email || ""}
                  disabled
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nomor WhatsApp / HP</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  type="tel"
                  className="pl-9 h-10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Alamat Pengiriman Lengkap</Label>
              <div className="relative">
                <Textarea
                  placeholder="Jl. Merdeka No. 123, Kelurahan, Kecamatan, Kota..."
                  className="min-h-[100px] text-xs"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" className="font-bold" disabled={isSaving}>
                {isSaving ? <Loader2 className="size-4 animate-spin mr-2" /> : <Save className="size-4 mr-2" />}
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
