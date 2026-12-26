"use client";

/**
 * Client-side gallery image resize & compression before uploading to Supabase Storage.
 * Targets max dimension ~1600px while preserving aspect ratio.
 * Avoids compressing already-small WebP/JPEG files unnecessarily.
 */
export async function compressGalleryImage(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<File> {
  if (
    typeof window === "undefined" ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  ) {
    return file;
  }

  return new Promise<File>((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve(file);
        return;
      }

      const maxSide = Math.max(w, h);
      const scale = maxSide > maxDimension ? maxDimension / maxSide : 1;
      const targetW = Math.round(w * scale);
      const targetH = Math.round(h * scale);

      // Skip re-encoding if already within bounds and under 650 KB
      if (scale === 1 && file.size <= 650 * 1024) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);

      const outputMime =
        file.type === "image/png" && file.size < 1.5 * 1024 * 1024
          ? "image/webp"
          : file.type === "image/webp"
          ? "image/webp"
          : "image/jpeg";

      const ext = outputMime === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^/.]+$/, "") || "photo";

      canvas.toBlob(
        (blob) => {
          if (!blob || (scale === 1 && blob.size >= file.size)) {
            resolve(file);
            return;
          }
          resolve(
            new File([blob], `${baseName}.${ext}`, {
              type: outputMime,
              lastModified: Date.now(),
            })
          );
        },
        outputMime,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
