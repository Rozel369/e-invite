"use client";

import { useEffect, useRef, useState } from "react";
import {
  Lock,
  Music,
  UploadCloud,
  Trash2,
  QrCode,
  AlertTriangle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getTierPolicy } from "@/lib/pricing/tiers";
import {
  listUploadedMusicAction,
  type StoredMusicTrack,
} from "@/app/actions/invitations";
import {
  uploadAdminMediaWithProgress,
  type InvitationFormState,
} from "./editor-helpers";

interface MusicKhqrTabProps {
  form: InvitationFormState;
  onChange: (patch: Partial<InvitationFormState>) => void;
}

export function MusicKhqrTab({ form, onChange }: MusicKhqrTabProps) {
  const policy = getTierPolicy(form.package_tier);
  const musicInputRef = useRef<HTMLInputElement>(null);
  const usdInputRef = useRef<HTMLInputElement>(null);
  const khrInputRef = useRef<HTMLInputElement>(null);

  const [musicProgress, setMusicProgress] = useState<number | null>(null);
  const [musicError, setMusicError] = useState<string | null>(null);
  const [existingTracks, setExistingTracks] = useState<StoredMusicTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);

  const [khqrUploading, setKhqrUploading] = useState<"usd" | "khr" | null>(null);
  const [khqrError, setKhqrError] = useState<string | null>(null);

  const loadTracks = async () => {
    setLoadingTracks(true);
    const res = await listUploadedMusicAction();
    setLoadingTracks(false);
    if (res.ok && res.data) {
      setExistingTracks(res.data);
    }
  };

  useEffect(() => {
    if (!policy.includesMusic) return;
    let active = true;
    void listUploadedMusicAction().then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setExistingTracks(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [policy.includesMusic]);

  const hasLeftoverDisallowedValues =
    !policy.includesMusic &&
    Boolean(
      form.music_url.trim() ||
        form.music_title.trim() ||
        form.khqr_usd_url.trim() ||
        form.khqr_khr_url.trim() ||
        form.bank_account_usd.trim() ||
        form.bank_account_khr.trim()
    );

  const handleMusicUpload = async (file: File) => {
    setMusicError(null);
    setMusicProgress(5);
    const res = await uploadAdminMediaWithProgress({
      file,
      kind: "music",
      packageTier: form.package_tier,
      onProgress: (pct) => setMusicProgress(pct),
    });
    setMusicProgress(null);
    if (!res.ok || !res.publicUrl) {
      setMusicError(res.error || "Failed to upload audio track.");
      return;
    }
    const cleanTitle =
      form.music_title.trim() || file.name.replace(/\.[^/.]+$/, "");
    onChange({ music_url: res.publicUrl, music_title: cleanTitle });
    void loadTracks();
  };

  const handleKhqrUpload = async (slot: "usd" | "khr", file: File) => {
    setKhqrError(null);
    setKhqrUploading(slot);
    // Do NOT compress KHQR images aggressively so QR scan reliability remains 100%
    const res = await uploadAdminMediaWithProgress({
      file,
      kind: slot === "usd" ? "khqr_usd" : "khqr_khr",
      packageTier: form.package_tier,
    });
    setKhqrUploading(null);
    if (!res.ok || !res.publicUrl) {
      setKhqrError(res.error || `Failed to upload ${slot.toUpperCase()} KHQR image.`);
      return;
    }
    if (slot === "usd") {
      onChange({ khqr_usd_url: res.publicUrl });
    } else {
      onChange({ khqr_khr_url: res.publicUrl });
    }
  };

  const inputCls =
    "w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/55 focus:border-gold focus:outline-none";

  if (!policy.includesMusic || !policy.includesKhqr) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-200/70 text-amber-900">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-amber-950">
            Premium &amp; VIP Custom Only
          </h3>
          <p className="max-w-md mx-auto text-xs text-amber-900/90 leading-relaxed">
            Background music, KHQR gift cards (USD &amp; KHR), and personalized{" "}
            <code>?to=</code> guest links are included in{" "}
            <strong>Premium ($59)</strong> and{" "}
            <strong>VIP Custom ($119)</strong> packages only. Switch the package
            tier in the Couple Info tab to unlock these features.
          </p>
          <p className="text-[11px] font-medium text-amber-800">
            Basic ($29) invitations cannot save music or KHQR values (enforced on both UI and server).
          </p>
        </div>

        {hasLeftoverDisallowedValues && (
          <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-3">
            <div className="flex items-start gap-2 text-xs text-red-900">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Leftover Music / KHQR data detected on a Basic invitation
                </p>
                <p className="mt-0.5">
                  The server will reject saving until these fields are cleared or the package is upgraded to Premium/VIP.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onChange({
                  music_url: "",
                  music_title: "",
                  khqr_usd_url: "",
                  khqr_khr_url: "",
                  bank_account_usd: "",
                  bank_account_khr: "",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Disallowed Music &amp; KHQR Fields</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* BACKGROUND MUSIC */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Music className="h-4 w-4 text-gold-dark" />
            <h3 className="font-serif text-lg font-semibold text-charcoal">
              Background Music
            </h3>
          </div>
          {form.music_url && (
            <button
              type="button"
              onClick={() => onChange({ music_url: "", music_title: "" })}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Track</span>
            </button>
          )}
        </div>

        <div>
          <label htmlFor="music-title" className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
            Music Title (music_title)
          </label>
          <input
            id="music-title"
            type="text"
            value={form.music_title}
            onChange={(e) => onChange({ music_title: e.target.value })}
            placeholder="e.g. A Thousand Years (Instrumental)"
            className={inputCls}
          />
        </div>

        <input
          ref={musicInputRef}
          type="file"
          accept=".mp3,.m4a,audio/mpeg,audio/mp4,audio/x-m4a"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleMusicUpload(file);
            e.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={musicProgress !== null}
            onClick={() => musicInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-emerald px-4 py-2.5 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60"
          >
            {musicProgress !== null ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-light" />
            ) : (
              <UploadCloud className="h-3.5 w-3.5 text-gold-light" />
            )}
            <span>
              {musicProgress !== null
                ? `Uploading ${musicProgress}%...`
                : "Upload MP3 / M4A"}
            </span>
          </button>
          <span className="text-[11px] text-muted">
            MP3 or M4A only • max 15 MB
          </span>
        </div>

        {musicProgress !== null && (
          <div className="h-2 w-full rounded-full bg-cream-dark overflow-hidden">
            <div
              className="h-full bg-emerald transition-all"
              style={{ width: `${musicProgress}%` }}
            />
          </div>
        )}

        {musicError && (
          <p className="flex items-center gap-1.5 text-xs text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{musicError}</span>
          </p>
        )}

        {/* Audio preview player */}
        {form.music_url && (
          <div className="rounded-xl border border-gold/25 bg-ivory p-3 space-y-2">
            <p className="text-xs font-semibold text-charcoal truncate">
              Preview: {form.music_title || "Selected audio track"}
            </p>
            <audio controls src={form.music_url} className="w-full h-9" />
          </div>
        )}

        {/* Pick from previously uploaded tracks */}
        <div className="space-y-2 pt-2 border-t border-gold/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Or Pick Previously Uploaded Track
            </span>
            <button
              type="button"
              onClick={() => void loadTracks()}
              disabled={loadingTracks}
              className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-charcoal"
            >
              <RefreshCw className={`h-3 w-3 ${loadingTracks ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
          {existingTracks.length === 0 ? (
            <p className="text-[11px] text-muted">
              No previously uploaded tracks in <code>invitations/music</code> yet.
            </p>
          ) : (
            <select
              value={form.music_url}
              onChange={(e) => {
                const chosen = existingTracks.find(
                  (t) => t.publicUrl === e.target.value
                );
                if (chosen) {
                  onChange({
                    music_url: chosen.publicUrl,
                    music_title:
                      form.music_title || chosen.name.replace(/\.[^/.]+$/, ""),
                  });
                }
              }}
              className={inputCls}
            >
              <option value="">-- Choose an uploaded track --</option>
              {existingTracks.map((t) => (
                <option key={t.path} value={t.publicUrl}>
                  {t.name}
                  {t.size ? ` (${(t.size / (1024 * 1024)).toFixed(1)} MB)` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* KHQR USD & KHR */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2">
          <QrCode className="h-4 w-4 text-gold-dark" />
          <h3 className="font-serif text-lg font-semibold text-charcoal">
            KHQR Gift Cards (USD &amp; KHR)
          </h3>
        </div>

        {/* Prominent scan-test warning checklist */}
        <div className="rounded-xl border border-amber-400/70 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">
              Scan-test both QRs before publishing!
            </p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900">
              <li>Open ABA / Bakong app on your phone and scan BOTH the USD and KHR previews below.</li>
              <li>Confirm the recipient name and currency match the couple&apos;s exact bank details.</li>
              <li>Never crop off the red KHQR border or white quiet-zone padding.</li>
            </ul>
          </div>
        </div>

        {khqrError && (
          <p className="flex items-center gap-1.5 text-xs text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{khqrError}</span>
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* USD Slot */}
          <div className="rounded-2xl border border-gold/30 bg-ivory p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
                USD KHQR ($)
              </span>
              {form.khqr_usd_url && (
                <button
                  type="button"
                  onClick={() => onChange({ khqr_usd_url: "" })}
                  className="text-[11px] font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>

            {form.khqr_usd_url ? (
              <div className="mx-auto w-full max-w-[220px] rounded-2xl border-2 border-[#C8102E]/25 bg-white p-2 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.khqr_usd_url}
                  alt="KHQR USD Preview"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
            ) : (
              <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-gold/35 bg-cream text-center p-4">
                <p className="text-xs text-muted">
                  No USD KHQR uploaded yet
                </p>
              </div>
            )}

            <input
              ref={usdInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleKhqrUpload("usd", file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={khqrUploading !== null}
              onClick={() => usdInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60"
            >
              {khqrUploading === "usd" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5 text-gold-light" />
              )}
              <span>{form.khqr_usd_url ? "Replace USD QR" : "Upload USD QR"}</span>
            </button>

            <div>
              <label htmlFor="bank-usd" className="block text-[10px] font-semibold uppercase tracking-wider text-muted mb-1">
                Account Name / Number (USD)
              </label>
              <input
                id="bank-usd"
                type="text"
                value={form.bank_account_usd}
                onChange={(e) => onChange({ bank_account_usd: e.target.value })}
                placeholder="e.g. ABA • 001 234 567"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* KHR Slot */}
          <div className="rounded-2xl border border-gold/30 bg-ivory p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#C8102E]">
                KHR KHQR (៛)
              </span>
              {form.khqr_khr_url && (
                <button
                  type="button"
                  onClick={() => onChange({ khqr_khr_url: "" })}
                  className="text-[11px] font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>

            {form.khqr_khr_url ? (
              <div className="mx-auto w-full max-w-[220px] rounded-2xl border-2 border-[#C8102E]/25 bg-white p-2 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.khqr_khr_url}
                  alt="KHQR KHR Preview"
                  className="w-full h-auto rounded-xl object-contain"
                />
              </div>
            ) : (
              <div className="flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-gold/35 bg-cream text-center p-4">
                <p className="text-xs text-muted">
                  No KHR KHQR uploaded yet
                </p>
              </div>
            )}

            <input
              ref={khrInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleKhqrUpload("khr", file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={khqrUploading !== null}
              onClick={() => khrInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60"
            >
              {khqrUploading === "khr" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5 text-gold-light" />
              )}
              <span>{form.khqr_khr_url ? "Replace KHR QR" : "Upload KHR QR"}</span>
            </button>

            <div>
              <label htmlFor="bank-khr" className="block text-[10px] font-semibold uppercase tracking-wider text-muted mb-1">
                Account Name / Number (KHR)
              </label>
              <input
                id="bank-khr"
                type="text"
                value={form.bank_account_khr}
                onChange={(e) => onChange({ bank_account_khr: e.target.value })}
                placeholder="e.g. ABA • 001 234 568"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
