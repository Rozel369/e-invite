"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { ImageDropzone } from "./ImageDropzone";

interface SiteSettingsModalProps {
  open: boolean;
  settings: SiteSettingsRow;
  onClose: () => void;
  onSaved: (saved: SiteSettingsRow) => void;
}

export function SiteSettingsModal({
  open,
  settings,
  onClose,
  onSaved,
}: SiteSettingsModalProps) {
  const [heroTitle, setHeroTitle] = useState(settings.hero_title);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle);
  const [telegramUsername, setTelegramUsername] = useState(
    settings.telegram_username
  );
  const [contactPhone, setContactPhone] = useState(settings.contact_phone);
  const [khqrImageUrl, setKhqrImageUrl] = useState<string | null>(
    settings.khqr_image_url
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setHeroTitle(settings.hero_title);
    setHeroSubtitle(settings.hero_subtitle);
    setTelegramUsername(settings.telegram_username);
    setContactPhone(settings.contact_phone);
    setKhqrImageUrl(settings.khqr_image_url);
  }, [open, settings]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase is not configured. Check your .env.local file.");
      return;
    }

    const payload: SiteSettingsRow = {
      id: 1,
      hero_title: heroTitle.trim(),
      hero_subtitle: heroSubtitle.trim(),
      telegram_username: telegramUsername.trim().replace(/^@/, ""),
      contact_phone: contactPhone.trim(),
      khqr_image_url: khqrImageUrl,
    };

    setSaving(true);
    try {
      const { data, error: upsertError } = await supabase
        .from("site_settings")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (upsertError) throw upsertError;
      onSaved(data as SiteSettingsRow);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save site settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/70 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit Hero & Site Settings"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-gold/35 bg-ivory p-6 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-cream text-charcoal hover:bg-cream-dark"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-gold-dark border border-gold/30">
          <Sparkles className="h-3 w-3" />
          <span>Hero &amp; Concierge Settings</span>
        </div>

        <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal">
          Edit Hero Text &amp; Site Settings
        </h3>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Hero Subtitle
            </label>
            <textarea
              rows={3}
              required
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Telegram Username
              </label>
              <input
                type="text"
                required
                value={telegramUsername}
                onChange={(e) => setTelegramUsername(e.target.value)}
                placeholder="einvite_kh"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Contact Phone
              </label>
              <input
                type="text"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+855 12 888 999"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <ImageDropzone
            value={khqrImageUrl}
            onChange={setKhqrImageUrl}
            folder="khqr"
            label="Default KHQR Image"
            helperText="Upload your ABA / Bakong KHQR card image to Supabase Storage"
          />

          <div className="pt-4 border-t border-gold/20 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-gold/30 px-5 py-2.5 text-xs font-semibold text-muted hover:text-charcoal"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-2.5 text-xs font-semibold text-ivory hover:bg-charcoal-soft disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />}
              <span>Save Site Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
