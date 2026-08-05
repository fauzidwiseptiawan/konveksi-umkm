/**
 * Reusable Image Utility untuk Mengolah & Normalisasi URL Gambar dari Backend NestJS
 */

function getBackendBaseOrigin(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
  try {
    const parsed = new URL(apiUrl);
    return parsed.origin;
  } catch {
    return "http://localhost:5000";
  }
}

/**
 * Mengubah path relatif (misal: /uploads/designs/abc.webp) menjadi URL absolut yang valid
 */
export function getImageUrl(path?: string | null): string {
  if (!path || typeof path !== "string" || path.trim() === "") {
    return "";
  }

  const cleanPath = path.trim();

  // Jika sudah merupakan URL absolut, data URL (base64), atau blob
  if (
    cleanPath.startsWith("http://") ||
    cleanPath.startsWith("https://") ||
    cleanPath.startsWith("data:") ||
    cleanPath.startsWith("blob:")
  ) {
    return cleanPath;
  }

  // Jika berupa path relatif (misal: /uploads/... atau uploads/...)
  const backendOrigin = getBackendBaseOrigin();
  const formattedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;

  return `${backendOrigin}${formattedPath}`;
}
