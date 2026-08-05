"use client";

import {
    Download,
    ImagePlus,
    Palette,
    RotateCw,
    Type,
    ZoomIn
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { PlacementPosition } from "@/types/entities/design.types";

interface Design2DCanvasProps {
  onExportCanvas?: (
    dataUrl: string,
    placement: {
      position: PlacementPosition;
      xPosition: number;
      yPosition: number;
      scale: number;
      rotation: number;
    },
    garmentColor: string,
  ) => void;
}

const GARMENT_COLORS = [
  { label: "Hitam", hex: "#18181b" },
  { label: "Putih", hex: "#ffffff" },
  { label: "Navy", hex: "#1e3a8a" },
  { label: "Merah", hex: "#b91c1c text-white" },
  { label: "Olive", hex: "#3f6212" },
  { label: "Abu-abu", hex: "#4b5563" },
];

export function Design2DCanvas({ onExportCanvas }: Design2DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // States
  const [position, setPosition] = useState<PlacementPosition>("FRONT");
  const [garmentColor, setGarmentColor] = useState("#18181b");
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Transformations
  const [posX, setPosX] = useState(250);
  const [posY, setPosY] = useState(220);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Text Overlay
  const [customText, setCustomText] = useState("");
  const [textColor, setTextColor] = useState("#ffffff");
  const [fontSize, setFontSize] = useState(24);

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Upload Logo
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setLogoUrl(url);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setLogoImage(img);
      toast.success("Artwork logo berhasil diunggah ke 2D Canvas.");
    };
    img.src = url;
  };

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // 1. Clear & Background Garment Color
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = garmentColor;
    ctx.beginPath();
    ctx.roundRect(10, 10, width - 20, height - 20, 24);
    ctx.fill();
    ctx.strokeStyle = garmentColor === "#ffffff" ? "#e4e4e7" : "#3f3f46";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Draw T-Shirt Outline Mockup Silhouette
    ctx.save();
    ctx.strokeStyle = garmentColor === "#ffffff" ? "#94a3b8" : "#71717a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    // Neck Collar Curve
    ctx.beginPath();
    ctx.arc(width / 2, 50, 45, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    // Printable Area Guideline (Dashed Box)
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(161, 161, 170, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(120, 110, 260, 320);
    ctx.restore();

    // Printable Area Label
    ctx.font = "10px sans-serif";
    ctx.fillStyle = garmentColor === "#ffffff" ? "#64748b" : "#a1a1aa";
    ctx.textAlign = "center";
    ctx.fillText(`[ Area Sablon ${position} ]`, width / 2, 102);

    // 3. Draw Uploaded Artwork Logo
    if (logoImage) {
      ctx.save();
      ctx.translate(posX, posY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale, scale);

      const imgWidth = logoImage.width > 200 ? 200 : logoImage.width;
      const imgHeight = (logoImage.height / logoImage.width) * imgWidth;

      ctx.drawImage(
        logoImage,
        -imgWidth / 2,
        -imgHeight / 2,
        imgWidth,
        imgHeight,
      );

      // Selection bounding box if active
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        -imgWidth / 2 - 4,
        -imgHeight / 2 - 4,
        imgWidth + 8,
        imgHeight + 8,
      );

      ctx.restore();
    }

    // 4. Draw Custom Text Label
    if (customText.trim()) {
      ctx.save();
      ctx.font = `bold ${fontSize}px sans-serif`;
      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 4;
      ctx.fillText(customText, width / 2, 390);
      ctx.restore();
    }
  }, [
    garmentColor,
    position,
    logoImage,
    posX,
    posY,
    scale,
    rotation,
    customText,
    textColor,
    fontSize,
  ]);

  // Handle Dragging Artwork on Canvas
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!logoImage) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDragging(true);
    dragStartRef.current = { x: x - posX, y: y - posY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPosX(x - dragStartRef.current.x);
    setPosY(y - dragStartRef.current.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Export 2D Snapshot
  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    if (onExportCanvas) {
      onExportCanvas(
        dataUrl,
        {
          position,
          xPosition: Math.round(posX),
          yPosition: Math.round(posY),
          scale: Number(scale.toFixed(2)),
          rotation: Math.round(rotation),
        },
        garmentColor,
      );
    }

    toast.success("2D Mockup Canvas berhasil diexport!");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* 2D Canvas Display (Interactive) */}
      <Card className="lg:col-span-7 shadow-none rounded-2xl border border-border/50 bg-card flex flex-col items-center justify-center p-6">
        <div className="flex items-center justify-between w-full pb-4">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-full bg-primary/10 text-primary border-primary/20 text-xs"
            >
              2D Interactive Canvas Studio
            </Badge>
            <span className="text-muted-foreground text-xs">
              Drag artwork di canvas untuk menggeser posisi
            </span>
          </div>
          <Button size="sm" onClick={handleExport} className="gap-2 rounded-xl">
            <Download className="size-4" />
            Terapkan ke 3D & Simpan
          </Button>
        </div>

        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="rounded-2xl border border-border/60 shadow-xs cursor-move bg-background transition-shadow hover:shadow-md"
        />
      </Card>

      {/* Controls & Tools Panel */}
      <Card className="lg:col-span-5 shadow-none rounded-2xl border border-border/50 bg-card p-6 space-y-6">
        <CardHeader className="p-0">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Palette className="size-5 text-primary" />
            Pengaturan Desain & Sablon
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0 space-y-5">
          {/* Posisi Sablon & Warna Kaos */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold">
              Posisi Cetak / Sablon
            </Label>
            <Select
              value={position}
              onValueChange={(val) => setPosition(val as PlacementPosition)}
            >
              <SelectTrigger className="rounded-xl text-xs">
                <SelectValue placeholder="Pilih Posisi Sablon" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FRONT">Dada Depan (Front)</SelectItem>
                <SelectItem value="BACK">Punggung Belakang (Back)</SelectItem>
                <SelectItem value="LEFT_SLEEVE">
                  Lengan Kiri (Left Sleeve)
                </SelectItem>
                <SelectItem value="RIGHT_SLEEVE">
                  Lengan Kanan (Right Sleeve)
                </SelectItem>
              </SelectContent>
            </Select>

            <Label className="text-xs font-semibold pt-2 block">
              Warna Dasar Kaos
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              {GARMENT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setGarmentColor(c.hex)}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                  className={`size-7 rounded-full border-2 transition-transform ${
                    garmentColor === c.hex
                      ? "border-primary scale-110 shadow-xs"
                      : "border-border/60 hover:scale-105"
                  }`}
                />
              ))}
              <Input
                type="color"
                value={garmentColor}
                onChange={(e) => setGarmentColor(e.target.value)}
                className="size-7 p-0 rounded-full border-0 cursor-pointer"
                title="Pilih Warna Kustom"
              />
            </div>
          </div>

          {/* Upload Logo Artwork */}
          <div className="space-y-3 border-t border-border/40 pt-4">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <ImagePlus className="size-4 text-primary" />
              Upload Logo / Logo Artwork (PNG/SVG)
            </Label>
            <Input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="rounded-xl text-xs cursor-pointer"
            />
          </div>

          {/* Controls Skala & Rotasi Artwork */}
          {logoImage && (
            <div className="space-y-3 border-t border-border/40 pt-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold flex items-center gap-1">
                  <ZoomIn className="size-3.5 text-primary" /> Skala Logo (
                  {scale.toFixed(2)}x)
                </Label>
                <input
                  type="range"
                  min="0.2"
                  max="2.0"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-32 cursor-pointer accent-primary"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold flex items-center gap-1">
                  <RotateCw className="size-3.5 text-primary" /> Rotasi Logo (
                  {rotation}°)
                </Label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="5"
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                  className="w-32 cursor-pointer accent-primary"
                />
              </div>
            </div>
          )}

          {/* Custom Text Overlay */}
          <div className="space-y-3 border-t border-border/40 pt-4">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Type className="size-4 text-primary" />
              Teks Sablon Kustom
            </Label>
            <Input
              placeholder="Contoh: KONVEKSI MAJU PRIMA 2026"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="rounded-xl text-xs"
            />
            {customText.trim() && (
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <Label className="text-xs">Warna Teks:</Label>
                  <Input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="size-6 p-0 rounded-full border-0 cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-xs">Ukuran ({fontSize}px):</Label>
                  <input
                    type="range"
                    min="14"
                    max="48"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                    className="w-24 cursor-pointer accent-primary"
                  />
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
