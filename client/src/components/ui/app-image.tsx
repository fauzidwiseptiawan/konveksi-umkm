"use client";

import React, { useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";
import { getImageUrl } from "@/lib/image-utils";

export interface AppImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallbackSrc?: string;
  fallbackText?: string;
  showSkeleton?: boolean;
  containerClassName?: string;
}

/**
 * Reusable Image Component
 * - Mengolah path relatif backend secara otomatis via getImageUrl()
 * - Skeleton loading state otomatis
 * - Penanganan error ramah pengguna jika gambar gagal dimuat/404
 */
export const AppImage = React.forwardRef<HTMLImageElement, AppImageProps>(
  (
    {
      src,
      alt = "Gambar",
      fallbackSrc,
      fallbackText = "Gambar tidak dapat dimuat",
      showSkeleton = true,
      className = "",
      containerClassName = "",
      onError,
      onLoad,
      ...props
    },
    ref
  ) => {
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [hasError, setHasError] = useState<boolean>(false);

    const formattedSrc = getImageUrl(src);

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoading(false);
      onLoad?.(e);
    };

    const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
      setIsLoading(false);
      setHasError(true);
      onError?.(e);
    };

    if (!formattedSrc || hasError) {
      if (fallbackSrc) {
        return (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            ref={ref}
            src={fallbackSrc}
            alt={alt}
            className={className}
            {...props}
          />
        );
      }

      return (
        <div
          className={`flex flex-col items-center justify-center bg-muted/40 p-4 text-center text-muted-foreground border border-dashed rounded-xl ${containerClassName}`}
        >
          <ImageOff className="size-6 opacity-40 mb-1" />
          <span className="text-[11px] font-medium opacity-80">{fallbackText}</span>
        </div>
      );
    }

    return (
      <div className={`relative flex items-center justify-center ${containerClassName}`}>
        {isLoading && showSkeleton && (
          <div className="absolute inset-0 bg-muted/50 animate-pulse rounded-xl flex items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground/50" />
          </div>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={ref}
          src={formattedSrc}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          className={`${className} ${isLoading ? "opacity-0" : "opacity-100"} transition-opacity duration-200`}
          {...props}
        />
      </div>
    );
  }
);

AppImage.displayName = "AppImage";
