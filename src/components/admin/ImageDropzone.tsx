"use client";

import { useRef, useState } from "react";
import { UploadCloud, X, Loader2, Image as ImageIcon, AlertCircle } from "lucide-react";
import { uploadImageToSupabase } from "@/lib/supabase/storage";

interface ImageDropzoneProps {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: "templates" | "khqr" | "misc";
  label?: string;
  helperText?: string;
}

export function ImageDropzone({
  value,
  onChange,
  folder = "templates",
  label = "Upload Image",
  helperText = "Drag & drop JPG, PNG, or WebP (max 5 MB) to Supabase Storage",
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const { publicUrl } = await uploadImageToSupabase(file, folder);
      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:text-red-700"
          >
            <X className="h-3 w-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-4 transition-all ${
          dragging
            ? "border-gold bg-gold/10"
            : "border-gold/35 bg-cream/70 hover:border-gold hover:bg-cream"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void handleFile(file);
            }
            e.target.value = "";
          }}
        />

        {uploading ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-gold-dark" />
            <p className="mt-2 text-xs font-medium text-charcoal">
              Uploading to Supabase Storage...
            </p>
          </div>
        ) : value ? (
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt="Uploaded preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                <span>Image ready</span>
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted">{value}</p>
              <p className="mt-1.5 text-[11px] font-medium text-gold-dark">
                Click or drop a new image to replace
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-5 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
              <UploadCloud className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-charcoal">
              Drop image here or click to browse
            </p>
            <p className="mt-1 text-[11px] text-muted">{helperText}</p>
          </div>
        )}
      </div>

      {/* Optional direct URL input */}
      <input
        type="url"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value.trim() || null)}
        placeholder="Or paste an image URL directly (https://...)"
        className="w-full rounded-xl border border-gold/25 bg-ivory px-3.5 py-2 text-xs text-charcoal placeholder:text-muted/60 focus:border-gold focus:outline-none"
      />

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
