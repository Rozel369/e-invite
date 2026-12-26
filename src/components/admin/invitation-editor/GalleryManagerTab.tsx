"use client";

import { useRef, useState } from "react";
import {
  UploadCloud,
  Trash2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Loader2,
  GripVertical,
} from "lucide-react";
import type { DemoGalleryPhoto } from "@/data/preview-templates";
import { getGalleryLimit, formatGalleryLimitLabel } from "@/lib/invitations/limits";
import { compressGalleryImage } from "@/lib/invitations/image-compress";
import {
  deleteAdminMediaFile,
  uploadAdminMediaWithProgress,
  type InvitationFormState,
} from "./editor-helpers";

interface GalleryManagerTabProps {
  form: InvitationFormState;
  onChange: (patch: Partial<InvitationFormState>) => void;
}

interface UploadQueueItem {
  id: string;
  fileName: string;
  progress: number;
  status: "compressing" | "uploading" | "done" | "error";
  error?: string;
}

export function GalleryManagerTab({ form, onChange }: GalleryManagerTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draggingOver, setDraggingOver] = useState(false);
  const [dragPhotoIdx, setDragPhotoIdx] = useState<number | null>(null);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [confirmDeleteIdx, setConfirmDeleteIdx] = useState<number | null>(null);
  const [deletingStorage, setDeletingStorage] = useState(false);

  const photos = form.gallery_urls;
  const limit = getGalleryLimit(form.package_tier);
  const isAtOrOverLimit = limit !== null && photos.length >= limit;

  const handleFiles = async (fileList: FileList | File[]) => {
    setGlobalError(null);
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const currentCount = photos.length;
    if (limit !== null && currentCount + files.length > limit) {
      const remaining = Math.max(0, limit - currentCount);
      setGlobalError(
        `${form.package_tier} package allows max ${limit} gallery photos (${remaining} slot${
          remaining === 1 ? "" : "s"
        } left). Upgrade to add more.`
      );
      if (remaining === 0) return;
    }

    const allowedBatch =
      limit !== null
        ? files.slice(0, Math.max(0, limit - currentCount))
        : files;

    const addedPhotos: DemoGalleryPhoto[] = [];

    for (const rawFile of allowedBatch) {
      const qId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      // Client-side pre-check for obvious wrong type / oversize
      if (!["image/jpeg", "image/png", "image/webp"].includes(rawFile.type)) {
        setQueue((prev) => [
          {
            id: qId,
            fileName: rawFile.name,
            progress: 0,
            status: "error",
            error: "Only JPG, PNG, and WebP images are allowed.",
          },
          ...prev,
        ]);
        continue;
      }

      setQueue((prev) => [
        { id: qId, fileName: rawFile.name, progress: 5, status: "compressing" },
        ...prev,
      ]);

      // Resize/compress to ~1600px max dimension
      const compressed = await compressGalleryImage(rawFile, 1600, 0.82);

      if (compressed.size > 5 * 1024 * 1024) {
        setQueue((prev) =>
          prev.map((item) =>
            item.id === qId
              ? {
                  ...item,
                  status: "error",
                  error: "File exceeds 5 MB even after compression.",
                }
              : item
          )
        );
        continue;
      }

      setQueue((prev) =>
        prev.map((item) =>
          item.id === qId
            ? { ...item, status: "uploading", progress: 15 }
            : item
        )
      );

      const res = await uploadAdminMediaWithProgress({
        file: compressed,
        kind: "gallery",
        packageTier: form.package_tier,
        onProgress: (pct) => {
          setQueue((prev) =>
            prev.map((item) =>
              item.id === qId ? { ...item, progress: pct } : item
            )
          );
        },
      });

      if (!res.ok || !res.publicUrl) {
        setQueue((prev) =>
          prev.map((item) =>
            item.id === qId
              ? { ...item, status: "error", error: res.error || "Upload failed." }
              : item
          )
        );
        continue;
      }

      addedPhotos.push({
        id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        src: res.publicUrl,
        alt: `Wedding photo ${currentCount + addedPhotos.length + 1}`,
        captionKh: "",
        captionEn: "",
        aspect: "portrait",
      });

      setQueue((prev) =>
        prev.map((item) =>
          item.id === qId ? { ...item, status: "done", progress: 100 } : item
        )
      );
    }

    if (addedPhotos.length > 0) {
      onChange({ gallery_urls: [...photos, ...addedPhotos] });
    }
  };

  const movePhoto = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return;
    const copy = [...photos];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChange({ gallery_urls: copy });
  };

  const handleConfirmRemove = async (idx: number, deleteFromStorage: boolean) => {
    const target = photos[idx];
    if (!target) return;

    if (deleteFromStorage) {
      setDeletingStorage(true);
      const delRes = await deleteAdminMediaFile(target.src);
      setDeletingStorage(false);
      if (!delRes.ok) {
        setGlobalError(
          `Removed from gallery list, but could not delete storage file: ${delRes.error}`
        );
      }
    }

    onChange({ gallery_urls: photos.filter((_, i) => i !== idx) });
    setConfirmDeleteIdx(null);
  };

  return (
    <div className="space-y-5">
      {/* Count vs Limit Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-cream/65 px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-charcoal">
            Gallery Photos:{" "}
            <span
              className={
                limit !== null && photos.length > limit
                  ? "text-red-600"
                  : "text-emerald"
              }
            >
              {photos.length} / {formatGalleryLimitLabel(form.package_tier)}
            </span>
          </p>
          <p className="text-[11px] text-muted">
            {form.package_tier} tier • Photos are auto-resized to ~1600px max before upload.
          </p>
        </div>
        {limit !== null && (
          <div className="w-32 h-2 rounded-full bg-cream-dark overflow-hidden border border-gold/20">
            <div
              className={`h-full transition-all ${
                photos.length > limit
                  ? "bg-red-500"
                  : photos.length === limit
                  ? "bg-amber-500"
                  : "bg-emerald"
              }`}
              style={{ width: `${Math.min(100, (photos.length / limit) * 100)}%` }}
            />
          </div>
        )}
      </div>

      {globalError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{globalError}</span>
        </div>
      )}

      {/* Multi-Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDraggingOver(true);
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDraggingOver(false);
          if (e.dataTransfer.files?.length) {
            void handleFiles(e.dataTransfer.files);
          }
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
          draggingOver
            ? "border-gold bg-gold/10"
            : isAtOrOverLimit
            ? "border-amber-300 bg-amber-50/50"
            : "border-gold/35 bg-ivory hover:border-gold"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void handleFiles(e.target.files);
            }
            e.target.value = "";
          }}
        />
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
          <UploadCloud className="h-5 w-5" />
        </div>
        <p className="mt-2.5 text-sm font-semibold text-charcoal">
          Drag &amp; drop multiple photos or click to browse
        </p>
        <p className="mt-1 text-xs text-muted">
          JPG, PNG, or WebP only (max 5 MB each) • Stored securely in{" "}
          <code>e-invite-media</code>
        </p>
      </div>

      {/* Upload Progress Queue */}
      {queue.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-gold/25 bg-cream/60 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Recent Uploads
            </span>
            <button
              type="button"
              onClick={() => setQueue([])}
              className="text-[11px] font-medium text-muted hover:text-charcoal"
            >
              Clear list
            </button>
          </div>
          {queue.slice(0, 8).map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gold/20 bg-ivory px-3 py-2 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-charcoal">
                  {item.fileName}
                </span>
                <span className="shrink-0 text-[11px] text-muted">
                  {item.status === "compressing" && "Resizing..."}
                  {item.status === "uploading" && `${item.progress}%`}
                  {item.status === "done" && (
                    <span className="text-emerald-700 font-semibold">Done</span>
                  )}
                  {item.status === "error" && (
                    <span className="text-red-600 font-semibold">Rejected</span>
                  )}
                </span>
              </div>
              {(item.status === "compressing" || item.status === "uploading") && (
                <div className="h-1.5 w-full rounded-full bg-cream-dark overflow-hidden">
                  <div
                    className="h-full bg-emerald transition-all"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}
              {item.error && (
                <p className="text-[11px] text-red-600">{item.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Draggable Thumbnail Grid */}
      {photos.length === 0 ? (
        <p className="text-center text-xs text-muted py-6">
          No gallery photos uploaded yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((photo, idx) => (
            <div
              key={photo.id}
              draggable
              onDragStart={() => setDragPhotoIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragPhotoIdx !== null) {
                  movePhoto(dragPhotoIdx, idx);
                  setDragPhotoIdx(null);
                }
              }}
              onDragEnd={() => setDragPhotoIdx(null)}
              className={`group rounded-2xl border bg-ivory overflow-hidden flex flex-col ${
                dragPhotoIdx === idx ? "opacity-50 border-gold" : "border-gold/25"
              }`}
            >
              <div className="relative aspect-[4/3] bg-charcoal/10 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.src}
                  alt={photo.alt || `Photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 left-2 inline-flex items-center gap-0.5 rounded-full bg-charcoal/75 px-2 py-0.5 text-[10px] font-semibold text-ivory">
                  <GripVertical className="h-3 w-3 cursor-grab" />#{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteIdx(idx)}
                  aria-label={`Delete photo ${idx + 1}`}
                  className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-600/90 text-white hover:bg-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-2 space-y-1.5">
                <input
                  type="text"
                  placeholder="Caption (EN)"
                  value={photo.captionEn}
                  onChange={(e) =>
                    onChange({
                      gallery_urls: photos.map((p, i) =>
                        i === idx
                          ? { ...p, captionEn: e.target.value, alt: e.target.value || p.alt }
                          : p
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-gold/20 bg-cream px-2 py-1 text-[11px]"
                />
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePhoto(idx, idx - 1)}
                    aria-label="Move photo left"
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-gold/25 py-1 text-muted hover:text-charcoal disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === photos.length - 1}
                    onClick={() => movePhoto(idx, idx + 1)}
                    aria-label="Move photo right"
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-gold/25 py-1 text-muted hover:text-charcoal disabled:opacity-35"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDeleteIdx !== null && photos[confirmDeleteIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setConfirmDeleteIdx(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-gold/30 bg-ivory p-5 shadow-2xl space-y-4"
          >
            <h4 className="font-serif text-lg font-semibold text-charcoal">
              Remove Photo #{confirmDeleteIdx + 1}?
            </h4>
            <p className="text-xs text-muted leading-relaxed">
              Remove this photo from the invitation gallery list only, or also permanently delete the file from Supabase Storage (<code>e-invite-media</code>)?
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={deletingStorage}
                onClick={() => void handleConfirmRemove(confirmDeleteIdx, true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deletingStorage && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Remove &amp; Delete Storage File</span>
              </button>
              <button
                type="button"
                disabled={deletingStorage}
                onClick={() => void handleConfirmRemove(confirmDeleteIdx, false)}
                className="rounded-full border border-gold/35 bg-cream py-2.5 text-xs font-semibold text-charcoal hover:border-gold"
              >
                Remove from Gallery List Only
              </button>
              <button
                type="button"
                disabled={deletingStorage}
                onClick={() => setConfirmDeleteIdx(null)}
                className="py-1.5 text-xs font-medium text-muted hover:text-charcoal"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
