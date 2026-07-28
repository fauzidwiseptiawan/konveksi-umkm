export interface VectorAnalysisResult {
  colorCount: number;
  uniqueColors: string[];
  hasRasterImage: boolean;
  hasGradient: boolean;
  needsUnderbase: boolean;
  viewBox?: string;
  width?: number;
  height?: number;
  warnings: string[];
}

export class VectorAnalyzerUtil {
  /**
   * Menganalisis konten string XML/SVG untuk mengekstrak info warna & karakteristik sablon
   */
  static analyzeSvg(svgContent: string): VectorAnalysisResult {
    const warnings: string[] = [];
    const uniqueColorsSet = new Set<string>();

    // 1. Cek keberadaan raster image (<image ...>)
    const hasRasterImage = /<image\b/i.test(svgContent) || /data:image\//i.test(svgContent);
    if (hasRasterImage) {
      warnings.push("File vektor berisi elemen gambar raster (bitmap). Kualitas cetak sablon mungkin menurun.");
    }

    // 2. Cek gradien (<linearGradient>, <radialGradient>)
    const hasGradient = /<(linearGradient|radialGradient)\b/i.test(svgContent);
    if (hasGradient) {
      warnings.push("Gradient terdeteksi pada vektor. Sablon manual umumnya membutuhkan warna solid (flat color).");
    }

    // 3. Ekstrak warna dari atribut fill & stroke (#HEX, rgb, hsl, color names)
    const colorRegex = /(?:fill|stroke)\s*=\s*["']([^"']+)["']/gi;
    let match: RegExpExecArray | null;

    while ((match = colorRegex.exec(svgContent)) !== null) {
      const val = match[1].trim().toLowerCase();
      if (
        val !== "none" &&
        val !== "transparent" &&
        val !== "inherit" &&
        !val.startsWith("url(")
      ) {
        uniqueColorsSet.add(val);
      }
    }

    // Ekstrak warna dari atribut style="fill:#xxxxxx;..."
    const styleColorRegex = /(?:fill|stroke)\s*:\s*([^; "'}]+)/gi;
    while ((match = styleColorRegex.exec(svgContent)) !== null) {
      const val = match[1].trim().toLowerCase();
      if (
        val !== "none" &&
        val !== "transparent" &&
        val !== "inherit" &&
        !val.startsWith("url(")
      ) {
        uniqueColorsSet.add(val);
      }
    }

    const uniqueColors = Array.from(uniqueColorsSet);
    const colorCount = uniqueColors.length;

    // 4. Estimasi kebutuhan underbase putih (jika ada warna selain putih/transparan)
    const nonWhiteColors = uniqueColors.filter(
      (c) => c !== "#ffffff" && c !== "#fff" && c !== "white" && c !== "rgb(255,255,255)"
    );
    const needsUnderbase = nonWhiteColors.length > 0;

    // 5. Ekstrak viewBox & dimensi dasar
    let viewBox: string | undefined;
    let width: number | undefined;
    let height: number | undefined;

    const viewBoxMatch = svgContent.match(/viewBox\s*=\s*["']([^"']+)["']/i);
    if (viewBoxMatch) {
      viewBox = viewBoxMatch[1];
    }

    const widthMatch = svgContent.match(/\bwidth\s*=\s*["']([^"']+)["']/i);
    if (widthMatch) {
      const parsed = parseFloat(widthMatch[1]);
      if (!isNaN(parsed)) width = parsed;
    }

    const heightMatch = svgContent.match(/\bheight\s*=\s*["']([^"']+)["']/i);
    if (heightMatch) {
      const parsed = parseFloat(heightMatch[1]);
      if (!isNaN(parsed)) height = parsed;
    }

    if (colorCount > 8) {
      warnings.push(`Jumlah warna unik terdeteksi cukup banyak (${colorCount} warna). Pertimbangkan optimasi film sablon.`);
    }

    return {
      colorCount,
      uniqueColors,
      hasRasterImage,
      hasGradient,
      needsUnderbase,
      viewBox,
      width,
      height,
      warnings,
    };
  }
}
