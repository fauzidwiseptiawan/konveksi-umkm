"use client";

import { OrbitControls, Stage } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Box, Download, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import * as THREE from "three";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Design3DPreviewProps {
  textureUrl?: string | null;
  garmentColor?: string;
}

function RealisticTShirt({
  textureUrl,
  garmentColor = "#18181b",
}: {
  textureUrl?: string | null;
  garmentColor?: string;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  // Load 2D Artwork Texture dynamically
  useEffect(() => {
    if (!textureUrl) {
      setTexture(null);
      return;
    }

    const loader = new THREE.TextureLoader();
    loader.load(textureUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      setTexture(tex);
    });
  }, [textureUrl]);

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={1.1}>
      {/* 1. Main T-Shirt Body / Torso (Realistic Curved Mesh) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 3.4, 1.0, 16, 16, 16]} />
        <meshStandardMaterial
          color={garmentColor}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* 2. Left Sleeve */}
      <mesh
        position={[-1.75, 0.95, 0]}
        rotation={[0, 0, -0.45]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.65, 0.58, 1.4, 24]} />
        <meshStandardMaterial
          color={garmentColor}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* 3. Right Sleeve */}
      <mesh
        position={[1.75, 0.95, 0]}
        rotation={[0, 0, 0.45]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.65, 0.58, 1.4, 24]} />
        <meshStandardMaterial
          color={garmentColor}
          roughness={0.7}
          metalness={0.05}
        />
      </mesh>

      {/* 4. Crew Neck Collar Ring */}
      <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.1, 16, 32]} />
        <meshStandardMaterial
          color={garmentColor === "#ffffff" ? "#cbd5e1" : "#27272a"}
          roughness={0.8}
        />
      </mesh>

      {/* 5. Chest Print Decal Panel (Front Artwork Texture Projection) */}
      {texture && (
        <mesh position={[0, 0.05, 0.51]}>
          <planeGeometry args={[2.4, 3.1]} />
          <meshBasicMaterial
            map={texture}
            transparent={true}
            alphaTest={0.02}
            side={THREE.DoubleSide}
            polygonOffset={true}
            polygonOffsetFactor={-1}
          />
        </mesh>
      )}
    </group>
  );
}

export function Design3DPreview({
  textureUrl,
  garmentColor = "#18181b",
}: Design3DPreviewProps) {
  const [autoRotate, setAutoRotate] = useState(true);

  const handleDownloadSnapshot = () => {
    const canvas = document.querySelector(
      "#three-canvas canvas",
    ) as HTMLCanvasElement;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "3d-mockup-snapshot.png";
    a.click();
    toast.success("Gambar 3D Mockup berhasil diunduh.");
  };

  return (
    <Card className="relative flex flex-col items-center justify-center rounded-2xl border border-border/50 bg-card p-6 shadow-none min-h-[520px]">
      {/* Top Header Overlay */}
      <div className="absolute left-6 top-6 z-10 flex items-center gap-2">
        <Badge
          variant="outline"
          className="rounded-full bg-primary/10 text-primary border-primary/20 text-xs"
        >
          <Box className="mr-1 size-3.5" /> 3D WebGL Three.js Realistic Preview
        </Badge>
        <span className="text-muted-foreground text-xs hidden sm:inline">
          Rotasi 360° menggunakan Mouse / Touch
        </span>
      </div>

      {/* Top Action Overlay */}
      <div className="absolute right-6 top-6 z-10 flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAutoRotate((prev) => !prev)}
          className="gap-1.5 rounded-xl text-xs"
        >
          <RotateCw
            className={`size-3.5 ${autoRotate ? "animate-spin text-primary" : ""}`}
          />
          {autoRotate ? "Auto-Rotate ON" : "Auto-Rotate OFF"}
        </Button>

        <Button
          size="sm"
          onClick={handleDownloadSnapshot}
          className="gap-1.5 rounded-xl text-xs"
        >
          <Download className="size-3.5" /> Snapshot 3D
        </Button>
      </div>

      {/* 3D WebGL Canvas */}
      <div
        id="three-canvas"
        className="h-[460px] w-full rounded-2xl bg-gradient-to-b from-background via-muted/20 to-background overflow-hidden border border-border/30"
      >
        <Canvas
          camera={{ position: [0, 0, 7.5], fov: 45 }}
          gl={{ preserveDrawingBuffer: true }}
        >
          <ambientLight intensity={1.5} />
          <directionalLight position={[5, 8, 5]} intensity={1.8} castShadow />
          <directionalLight position={[-5, 5, -5]} intensity={0.8} />
          <pointLight position={[0, -5, 5]} intensity={0.5} />

          <Stage environment={null} preset="rembrandt" intensity={0.6}>
            <RealisticTShirt
              textureUrl={textureUrl}
              garmentColor={garmentColor}
            />
          </Stage>

          <OrbitControls
            autoRotate={autoRotate}
            autoRotateSpeed={2}
            enablePan={true}
            enableZoom={true}
            minDistance={4}
            maxDistance={12}
          />
        </Canvas>
      </div>
    </Card>
  );
}
