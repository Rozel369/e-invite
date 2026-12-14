"use client";

import { createBrowserSupabaseClient } from "./client";
import { MEDIA_BUCKET } from "./config";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

export interface UploadResult {
  publicUrl: string;
  path: string;
}

export async function uploadImageToSupabase(
  file: File,
  folder: "templates" | "khqr" | "misc" = "templates"
): Promise<UploadResult> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only JPG, PNG, WebP, or SVG images are supported.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const supabase = createBrowserSupabaseClient();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
    );
  }

  const safeExt =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
    "png";
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const filePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);

  return { publicUrl, path: filePath };
}
