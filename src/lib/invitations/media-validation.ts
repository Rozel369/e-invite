export type MediaUploadKind =
  | "gallery"
  | "story"
  | "khqr_usd"
  | "khqr_khr"
  | "music";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/x-m4a",
  "audio/aac",
]);

export function isAudioKind(kind: MediaUploadKind): boolean {
  return kind === "music";
}

export function isKhqrKind(kind: MediaUploadKind): boolean {
  return kind === "khqr_usd" || kind === "khqr_khr";
}

export type DetectedFileFormat = "jpg" | "png" | "webp" | "mp3" | "m4a" | null;

/**
 * Detects real file format via magic bytes so spoofed MIME types or renamed
 * executables/HTML/SVG files are strictly rejected server-side.
 */
export function detectMediaFormatFromBytes(bytes: Uint8Array): DetectedFileFormat {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: "RIFF" ???? "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  // MP3 with ID3v2 header: "ID3"
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    return "mp3";
  }

  // MP3 raw MPEG audio frame sync: 0xFF followed by 0xE0..0xFF (exclude ADTS/reserved)
  if (
    bytes[0] === 0xff &&
    (bytes[1] === 0xfb || bytes[1] === 0xf3 || bytes[1] === 0xf2)
  ) {
    return "mp3";
  }

  // M4A / MP4 audio container: bytes 4..7 === "ftyp"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return "m4a";
  }

  return null;
}

export function getContentTypeForFormat(fmt: Exclude<DetectedFileFormat, null>): string {
  switch (fmt) {
    case "jpg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "mp3":
      return "audio/mpeg";
    case "m4a":
      return "audio/mp4";
  }
}

export interface MediaValidationResult {
  ok: boolean;
  error?: string;
  format?: Exclude<DetectedFileFormat, null>;
  contentType?: string;
}

/**
 * Validates uploaded media against kind, MIME type, size limit, and magic bytes.
 */
export function validateMediaUpload(params: {
  kind: MediaUploadKind;
  mimeType: string;
  fileName: string;
  size: number;
  headerBytes: Uint8Array;
}): MediaValidationResult {
  const { kind, mimeType, fileName, size, headerBytes } = params;
  const lowerMime = (mimeType || "").toLowerCase().trim();
  const ext = (fileName.split(".").pop() || "").toLowerCase();

  if (size <= 0) {
    return { ok: false, error: "File is empty." };
  }

  if (isAudioKind(kind)) {
    if (size > MAX_AUDIO_SIZE_BYTES) {
      return {
        ok: false,
        error: `Music file is too large (${(size / (1024 * 1024)).toFixed(
          1
        )} MB). Maximum allowed size is 15 MB.`,
      };
    }

    const allowedExt = ext === "mp3" || ext === "m4a";
    if (!ALLOWED_AUDIO_MIME_TYPES.has(lowerMime) && !allowedExt) {
      return {
        ok: false,
        error: "Unsupported audio format. Only MP3 and M4A files are allowed.",
      };
    }

    const detected = detectMediaFormatFromBytes(headerBytes);
    if (detected !== "mp3" && detected !== "m4a") {
      return {
        ok: false,
        error:
          "File contents do not match a valid MP3 or M4A audio file. Rejected for security.",
      };
    }

    return {
      ok: true,
      format: detected,
      contentType: getContentTypeForFormat(detected),
    };
  }

  // Image validation (jpg/png/webp ONLY — reject svg, gif, pdf, exe, etc.)
  if (size > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      error: `Image is too large (${(size / (1024 * 1024)).toFixed(
        1
      )} MB). Maximum allowed size is 5 MB.`,
    };
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(lowerMime)) {
    return {
      ok: false,
      error:
        "Unsupported image format. Only JPG, PNG, and WebP images are allowed.",
    };
  }

  const detected = detectMediaFormatFromBytes(headerBytes);
  if (detected !== "jpg" && detected !== "png" && detected !== "webp") {
    return {
      ok: false,
      error:
        "File contents do not match a valid JPG, PNG, or WebP image. Rejected for security.",
    };
  }

  return {
    ok: true,
    format: detected,
    contentType: getContentTypeForFormat(detected),
  };
}

/**
 * Extracts the storage object path inside `e-invite-media` from a public Supabase Storage URL.
 * Returns null if the URL does not point to this bucket.
 */
export function extractStoragePathFromPublicUrl(
  publicUrl: string,
  bucketName = "e-invite-media"
): string | null {
  try {
    // Reject traversal sequences in raw input before WHATWG URL normalization strips `..`
    const decodedWhole = decodeURIComponent(publicUrl);
    if (decodedWhole.includes("..") || decodedWhole.includes("\\")) {
      return null;
    }
    const parsed = new URL(publicUrl);
    const marker = `/storage/v1/object/public/${bucketName}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const rawPath = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
    if (!rawPath || rawPath.includes("..") || rawPath.startsWith("/")) {
      return null;
    }
    return rawPath;
  } catch {
    return null;
  }
}
