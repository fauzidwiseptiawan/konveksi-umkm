import { Injectable, Logger } from "@nestjs/common";
import * as fs from "fs";
import { join } from "path";
import sharp from "sharp";
import { exec } from "child_process";
import { promisify } from "util";
import { StorageUtil } from "../../../../common/utils/storage.util";
import { VectorAnalyzerUtil, VectorAnalysisResult } from "./vector-analyzer.util";
import { PrismaService } from "../../../../database/prisma.service";

const execAsync = promisify(exec);

export interface ProcessVectorJobData {
  revisionId: string;
  originalRelativePath: string;
  mimeType: string;
  originalFileName: string;
}

@Injectable()
export class VectorProcessingProcessor {
  private readonly logger = new Logger(VectorProcessingProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Memproses file vektor (konversi, rasterisasi, & ekstraksi metadata) secara asinkron
   */
  async processVectorJob(data: ProcessVectorJobData): Promise<void> {
    const { revisionId, originalRelativePath, mimeType, originalFileName } = data;
    const absoluteOriginalPath = StorageUtil.getAbsolutePath(originalRelativePath);

    if (!absoluteOriginalPath || !fs.existsSync(absoluteOriginalPath)) {
      await this.markJobFailed(revisionId, `File asli tidak ditemukan di path: ${originalRelativePath}`);
      return;
    }

    try {
      // 1. Update status job -> PROCESSING
      await this.prisma.designProcessingJob.upsert({
        where: { revisionId },
        create: {
          revisionId,
          status: "PROCESSING",
          startedAt: new Date(),
        },
        update: {
          status: "PROCESSING",
          startedAt: new Date(),
        },
      });

      let svgContent: string | null = null;
      let svgRelativePath: string | null = null;
      let pngRelativePath: string | null = null;
      let analysisResult: VectorAnalysisResult = {
        colorCount: 0,
        uniqueColors: [],
        hasRasterImage: false,
        hasGradient: false,
        needsUnderbase: false,
        warnings: [],
      };

      const lowerName = originalFileName.toLowerCase();
      const isSvg = mimeType === "image/svg+xml" || lowerName.endsWith(".svg");

      if (isSvg) {
        // SVG langsung dibaca & diproses
        svgContent = await fs.promises.readFile(absoluteOriginalPath, "utf-8");
        svgRelativePath = originalRelativePath;
      } else {
        // Coba konversi AI/EPS/PDF -> SVG menggunakan Inkscape / Ghostscript jika tersedia
        const converted = await this.tryConvertVectorToSvg(absoluteOriginalPath, lowerName);
        if (converted.svgContent) {
          svgContent = converted.svgContent;
          // Simpan file SVG hasil konversi
          const svgDir = join(process.cwd(), "uploads", "designs", "svg");
          if (!fs.existsSync(svgDir)) {
            fs.mkdirSync(svgDir, { recursive: true });
          }
          const svgFileName = `conv-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}.svg`;
          const svgAbsPath = join(svgDir, svgFileName);
          await fs.promises.writeFile(svgAbsPath, svgContent);
          svgRelativePath = `/uploads/designs/svg/${svgFileName}`;
        } else {
          analysisResult.warnings.push(
            "Konverter server (Inkscape/Ghostscript) tidak terdeteksi. File vektor disimpan mentah tanpa preview SVG otomatis."
          );
        }
      }

      // Analisis SVG jika SVG tersedia
      if (svgContent) {
        analysisResult = VectorAnalyzerUtil.analyzeSvg(svgContent);

        // Rasterisasi SVG -> PNG WebP transparan resolusi tinggi (1200px)
        try {
          const pngDir = join(process.cwd(), "uploads", "designs", "preview");
          if (!fs.existsSync(pngDir)) {
            fs.mkdirSync(pngDir, { recursive: true });
          }
          const pngFileName = `preview-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}.webp`;
          const pngAbsPath = join(pngDir, pngFileName);

          await sharp(Buffer.from(svgContent))
            .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 90 })
            .toFile(pngAbsPath);

          pngRelativePath = `/uploads/designs/preview/${pngFileName}`;
        } catch (err: any) {
          this.logger.warn(`Gagal rasterisasi SVG ke PNG: ${err.message}`);
          analysisResult.warnings.push("Rasterisasi PNG transparan gagal.");
        }
      }

      // Update DesignRevision dengan metadata vektor hasil analisis
      await this.prisma.designRevision.update({
        where: { id: revisionId },
        data: {
          fileSvgUrl: svgRelativePath,
          filePngUrl: pngRelativePath,
          colorCount: analysisResult.colorCount,
          needsUnderbase: analysisResult.needsUnderbase,
          hasRasterImage: analysisResult.hasRasterImage,
          vectorMetadata: {
            uniqueColors: analysisResult.uniqueColors,
            hasGradient: analysisResult.hasGradient,
            viewBox: analysisResult.viewBox,
            width: analysisResult.width,
            height: analysisResult.height,
          },
        },
      });

      // Update Job -> COMPLETED
      await this.prisma.designProcessingJob.update({
        where: { revisionId },
        data: {
          status: "COMPLETED",
          warnings: analysisResult.warnings,
          completedAt: new Date(),
        },
      });

      this.logger.log(`Vector processing job COMPLETED for revision ${revisionId}`);
    } catch (error: any) {
      this.logger.error(`Error processing vector job: ${error.message}`, error.stack);
      await this.markJobFailed(revisionId, error.message || "Gagal memproses file vektor.");
    }
  }

  private async markJobFailed(revisionId: string, errorMessage: string): Promise<void> {
    await this.prisma.designProcessingJob.upsert({
      where: { revisionId },
      create: {
        revisionId,
        status: "FAILED",
        errorMessage,
        completedAt: new Date(),
      },
      update: {
        status: "FAILED",
        errorMessage,
        completedAt: new Date(),
      },
    });
  }

  /**
   * Helper konversi AI/EPS/PDF ke SVG lewat CLI Inkscape / Ghostscript
   */
  private async tryConvertVectorToSvg(
    inputAbsPath: string,
    fileName: string
  ): Promise<{ svgContent: string | null }> {
    try {
      // Cek apakah inkscape terinstall
      const outputSvgPath = `${inputAbsPath}.converted.svg`;
      const cmd = `inkscape "${inputAbsPath}" --export-filename="${outputSvgPath}"`;
      
      await execAsync(cmd, { timeout: 15000 });
      if (fs.existsSync(outputSvgPath)) {
        const svgContent = await fs.promises.readFile(outputSvgPath, "utf-8");
        // Hapus file temporary
        fs.unlinkSync(outputSvgPath);
        return { svgContent };
      }
    } catch (e) {
      // Inkscape tidak ada / timeout / gagal, fallback halus
    }

    return { svgContent: null };
  }
}
