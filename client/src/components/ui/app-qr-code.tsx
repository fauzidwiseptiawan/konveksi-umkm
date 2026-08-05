"use client";

import React, { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export interface AppQrCodeProps {
  value: string;
  size?: number;
  title?: string;
  subtitle?: string;
  showActions?: boolean;
  className?: string;
}

/**
 * Reusable Dynamic QR Code Component
 * - Merender QR Code berbasis SVG dengan performa tinggi & responsif
 * - Dilengkapi aksi Salin Link & Unduh Berkas QR SVG secara langsung
 */
export function AppQrCode({
  value,
  size = 140,
  title = "Pindai Kode QR",
  subtitle,
  showActions = true,
  className = "",
}: AppQrCodeProps) {
  const qrRef = useRef<HTMLDivElement>(null);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(value);
    toast.success("Link berhasil disalin ke clipboard!");
  };

  const handleDownloadSvg = () => {
    if (!qrRef.current) return;
    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `qrcode-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Kode QR berhasil diunduh.");
  };

  return (
    <div
      className={`flex flex-col items-center justify-center p-4 bg-card border rounded-2xl shadow-xs space-y-3 text-center ${className}`}
    >
      {title && (
        <div className="space-y-0.5">
          <h4 className="text-xs font-bold text-foreground flex items-center justify-center gap-1.5">
            <QrCode className="size-4 text-primary" /> {title}
          </h4>
          {subtitle && <p className="text-[10px] text-muted-foreground">{subtitle}</p>}
        </div>
      )}

      <div ref={qrRef} className="bg-white p-3 rounded-xl border shadow-inner">
        <QRCodeSVG
          value={value}
          size={size}
          level="H"
          includeMargin={false}
        />
      </div>

      {showActions && (
        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="h-7 text-[11px] font-semibold gap-1 rounded-lg"
          >
            <Copy className="size-3" /> Salin Link
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadSvg}
            className="h-7 text-[11px] font-semibold gap-1 rounded-lg"
          >
            <Download className="size-3" /> Unduh QR
          </Button>
        </div>
      )}
    </div>
  );
}
