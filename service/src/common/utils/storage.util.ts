import { join } from "path";
import * as fs from "fs";
import sharp from "sharp";

export class StorageUtil {
  /**
   * Mengubah string nama menjadi slug yang aman untuk nama file (kebab-case)
   */
  static slugify(text: string): string {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, "-") // Ganti spasi & karakter non-alphanumeric dengan hyphen (-)
      .replace(/^-+|-+$/g, ""); // Hapus hyphen di awal dan akhir string
  }

  /**
   * Helper utility untuk membersihkan property bertipe `undefined` dari sebuah objek payload
   */
  static cleanUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(obj).filter(([_, v]) => v !== undefined),
    ) as Partial<T>;
  }

  /**
   * Mengubah path relatif (misal: /uploads/avatars/abc.jpg) menjadi full URL
   */
  static getFullUrl(
    relativePath: string | null | undefined,
    appUrl: string,
  ): string | null {
    if (!relativePath) return null;
    if (
      relativePath.startsWith("http://") ||
      relativePath.startsWith("https://")
    ) {
      return relativePath;
    }

    const cleanedAppUrl = appUrl.endsWith("/") ? appUrl.slice(0, -1) : appUrl;
    const cleanedPath = relativePath.startsWith("/")
      ? relativePath
      : `/${relativePath}`;

    return `${cleanedAppUrl}${cleanedPath}`;
  }

  /**
   * Mengubah path relatif database menjadi path file sistem absolut
   */
  static getAbsolutePath(
    relativePath: string | null | undefined,
  ): string | null {
    if (!relativePath) return null;
    const cleanedPath = relativePath.startsWith("/")
      ? relativePath.substring(1)
      : relativePath;
    return join(process.cwd(), cleanedPath);
  }

  /**
   * Menghapus file secara aman dari sistem jika ada
   */
  static deleteFile(relativePath: string | null | undefined): boolean {
    const absolutePath = this.getAbsolutePath(relativePath);
    if (!absolutePath) return false;

    try {
      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
        return true;
      }
    } catch (error) {
      console.error(`Gagal menghapus file pada path: ${absolutePath}`, error);
    }
    return false;
  }

  /**
   * Normalisasi folder tujuan penyimpanan
   */
  private static normalizeSubFolder(subFolder: string): string {
    const cleaned = subFolder.startsWith("/")
      ? subFolder.substring(1)
      : subFolder;
    return cleaned.startsWith("uploads") ? cleaned : join("uploads", cleaned);
  }

  /**
   * Mengompresi buffer gambar, mengubah format ke WebP, melakukan resize,
   * dan menyimpannya secara aman di direktori target dengan penamaan berdasarkan entitas & tanggal.
   */
  static async saveAndCompressImage(
    file: Express.Multer.File,
    targetSubFolder: string = "avatars",
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      fileNamePrefix?: string;
    } = {},
  ): Promise<string> {
    const {
      maxWidth = 800,
      maxHeight = 800,
      quality = 80,
      fileNamePrefix,
    } = options;
    const normalizedSubFolder = this.normalizeSubFolder(targetSubFolder);

    const targetDir = join(process.cwd(), normalizedSubFolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Format tanggal YYYYMMDD (contoh: 20260727)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    const nameSlug = fileNamePrefix
      ? this.slugify(fileNamePrefix)
      : file.fieldname;

    const fileName = `${nameSlug}-${dateStr}-${randomSuffix}.webp`;
    const absolutePath = join(targetDir, fileName);

    await sharp(file.buffer)
      .resize({
        width: maxWidth,
        height: maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality })
      .toFile(absolutePath);

    return `/${normalizedSubFolder}/${fileName}`;
  }

  /**
   * Mengupdate file gambar: menghapus file lama jika ada, kemudian mengompresi
   * dan menyimpan file baru. Jika file baru tidak disediakan, mengembalikan path lama.
   */
  static async updateAndCompressImage(
    newFile: Express.Multer.File | undefined | null,
    oldRelativePath: string | null | undefined,
    targetSubFolder: string = "avatars",
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
      fileNamePrefix?: string;
    } = {},
  ): Promise<string | null | undefined> {
    if (!newFile) {
      return oldRelativePath;
    }

    if (oldRelativePath) {
      this.deleteFile(oldRelativePath);
    }

    return this.saveAndCompressImage(newFile, targetSubFolder, options);
  }

  /**
   * Menjalankan operasi database / callback secara transaksional dengan penamaan file berbasis entitas & tanggal.
   * - Otomatis mengompres & menyimpan berkas baru jika ada.
   * - Otomatis melakukan ROLLBACK (menghapus berkas baru) jika operasi database gagal/throw error.
   * - Otomatis menghapus berkas lama setelah operasi database BERHASIL.
   */
  static async handleImageUpload<T>(params: {
    newFile?: Express.Multer.File | null;
    oldRelativePath?: string | null;
    subFolder: string;
    fileNamePrefix?: string;
    options?: { maxWidth?: number; maxHeight?: number; quality?: number };
    operation: (newPath: string | undefined) => Promise<T>;
  }): Promise<T> {
    const {
      newFile,
      oldRelativePath,
      subFolder,
      fileNamePrefix,
      options: imgOpt = {},
      operation,
    } = params;

    let newPath: string | undefined;
    if (newFile) {
      newPath = await this.saveAndCompressImage(newFile, subFolder, {
        ...imgOpt,
        fileNamePrefix,
      });
    }

    try {
      const result = await operation(newPath);

      // Hapus gambar lama HANYA jika operasi database berhasil & gambar baru berhasil diunggah
      if (newPath && oldRelativePath) {
        this.deleteFile(oldRelativePath);
      }

      return result;
    } catch (error) {
      // Rollback: Hapus berkas baru jika operasi DB gagal/exception terjadi
      if (newPath) {
        this.deleteFile(newPath);
      }
      throw error;
    }
  }

  /**
   * Menyimpan file apa adanya (tanpa kompresi gambar) ke direktori target.
   */
  static async saveFile(
    file: Express.Multer.File,
    targetSubFolder: string = "files",
    fileNamePrefix?: string,
  ): Promise<string> {
    const normalizedSubFolder = this.normalizeSubFolder(targetSubFolder);

    const targetDir = join(process.cwd(), normalizedSubFolder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const ext = file.originalname.split(".").pop();

    const nameSlug = fileNamePrefix
      ? this.slugify(fileNamePrefix)
      : file.fieldname;

    const fileName = `${nameSlug}-${dateStr}-${randomSuffix}${ext ? `.${ext}` : ""}`;
    const absolutePath = join(targetDir, fileName);

    await fs.promises.writeFile(absolutePath, file.buffer);

    return `/${normalizedSubFolder}/${fileName}`;
  }

  /**
   * Mengupdate file apa adanya: menghapus file lama jika ada, kemudian menyimpan file baru.
   */
  static async updateFile(
    newFile: Express.Multer.File | undefined | null,
    oldRelativePath: string | null | undefined,
    targetSubFolder: string = "files",
    fileNamePrefix?: string,
  ): Promise<string | null | undefined> {
    if (!newFile) {
      return oldRelativePath;
    }

    if (oldRelativePath) {
      this.deleteFile(oldRelativePath);
    }

    return this.saveFile(newFile, targetSubFolder, fileNamePrefix);
  }
}
