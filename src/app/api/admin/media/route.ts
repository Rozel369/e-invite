import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminServer } from "@/lib/supabase/admin-auth";
import { MEDIA_BUCKET } from "@/lib/supabase/config";
import { getTierPolicy, normalizeTierName } from "@/lib/pricing/tiers";
import {
  extractStoragePathFromPublicUrl,
  isAudioKind,
  isKhqrKind,
  MAX_AUDIO_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  validateMediaUpload,
  type MediaUploadKind,
} from "@/lib/invitations/media-validation";

const VALID_KINDS = new Set<MediaUploadKind>([
  "gallery",
  "story",
  "khqr_usd",
  "khqr_khr",
  "music",
]);

function getStorageFolder(kind: MediaUploadKind): string {
  switch (kind) {
    case "gallery":
      return "invitations/gallery";
    case "story":
      return "invitations/story";
    case "khqr_usd":
    case "khqr_khr":
      return "invitations/khqr";
    case "music":
      return "invitations/music";
  }
}

/**
 * Admin-only media upload endpoint for the Live Invitation Editor.
 * - Strictly checks admin session server-side (401/403).
 * - Validates MIME type, extension, file size, and magic bytes.
 * - Rejects SVG, HTML, executables, and spoofed files.
 * - Enforces package tier limits (Basic cannot upload music or KHQR).
 * - Randomizes storage filenames via crypto.randomUUID().
 * - Uses the authenticated admin's Supabase client so Storage RLS also applies.
 */
export async function POST(request: NextRequest) {
  const auth = await requireAdminServer();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form payload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const rawKind = String(formData.get("kind") ?? "gallery") as MediaUploadKind;
  const rawTier = String(formData.get("packageTier") ?? "Premium");

  if (!VALID_KINDS.has(rawKind)) {
    return NextResponse.json(
      { ok: false, error: "Invalid upload category." },
      { status: 400 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "No file provided." },
      { status: 400 }
    );
  }

  const tier = normalizeTierName(rawTier);
  const policy = getTierPolicy(tier);

  // Enforce package tier rules server-side on uploads too
  if (isAudioKind(rawKind) && !policy.includesMusic) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Background music uploads are only available on Premium ($59) and VIP Custom ($119) packages.",
      },
      { status: 403 }
    );
  }

  if (isKhqrKind(rawKind) && !policy.includesKhqr) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "KHQR image uploads are only available on Premium ($59) and VIP Custom ($119) packages.",
      },
      { status: 403 }
    );
  }

  // Quick size check before reading entire file into memory
  const maxAllowed = isAudioKind(rawKind)
    ? MAX_AUDIO_SIZE_BYTES
    : MAX_IMAGE_SIZE_BYTES;
  if (file.size <= 0) {
    return NextResponse.json(
      { ok: false, error: "File is empty." },
      { status: 400 }
    );
  }
  if (file.size > maxAllowed) {
    return NextResponse.json(
      {
        ok: false,
        error: isAudioKind(rawKind)
          ? `Music file is too large (${(file.size / (1024 * 1024)).toFixed(
              1
            )} MB). Maximum allowed size is 15 MB.`
          : `Image is too large (${(file.size / (1024 * 1024)).toFixed(
              1
            )} MB). Maximum allowed size is 5 MB.`,
      },
      { status: 413 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  const validation = validateMediaUpload({
    kind: rawKind,
    mimeType: file.type,
    fileName: file.name,
    size: bytes.byteLength,
    headerBytes: bytes.subarray(0, 16),
  });

  if (!validation.ok || !validation.format || !validation.contentType) {
    return NextResponse.json(
      { ok: false, error: validation.error || "Invalid file." },
      { status: 400 }
    );
  }

  // Randomized UUID storage filename (never trusts user-supplied filename)
  const folder = getStorageFolder(rawKind);
  const randomizedName = `${randomUUID()}.${validation.format}`;
  const storagePath = `${folder}/${randomizedName}`;

  const { error: uploadError } = await auth.supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, bytes, {
      contentType: validation.contentType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    console.error("[POST /api/admin/media] Supabase upload error:", uploadError);
    return NextResponse.json(
      {
        ok: false,
        error:
          uploadError.message ||
          "Failed to upload file to Supabase Storage. Ensure the storage migration has been applied.",
      },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

  return NextResponse.json({
    ok: true,
    publicUrl,
    path: storagePath,
    kind: rawKind,
    format: validation.format,
    size: bytes.byteLength,
  });
}

/**
 * Admin-only deletion of a single storage object under `invitations/` in `e-invite-media`.
 */
export async function DELETE(request: NextRequest) {
  const auth = await requireAdminServer();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  let body: { publicUrl?: string; path?: string };
  try {
    body = (await request.json()) as { publicUrl?: string; path?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const storagePath = body.path?.trim()
    ? body.path.trim()
    : body.publicUrl
    ? extractStoragePathFromPublicUrl(body.publicUrl, MEDIA_BUCKET)
    : null;

  if (
    !storagePath ||
    !storagePath.startsWith("invitations/") ||
    storagePath.includes("..")
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid or protected storage path." },
      { status: 400 }
    );
  }

  const { error } = await auth.supabase.storage
    .from(MEDIA_BUCKET)
    .remove([storagePath]);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, deletedPath: storagePath });
}
