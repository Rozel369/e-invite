"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Trash2, Sparkles, AlertCircle } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  DEFAULT_PALETTES_BY_CATEGORY,
  type TemplateCategoryValue,
  type TemplateRow,
} from "@/lib/supabase/types";
import { ImageDropzone } from "./ImageDropzone";

interface TemplateEditorModalProps {
  open: boolean;
  template: TemplateRow | null;
  onClose: () => void;
  onSaved: (saved: TemplateRow, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}

const CATEGORIES: TemplateCategoryValue[] = [
  "Traditional Khmer",
  "Modern Minimalist",
  "Floral Luxury",
  "Royal Gold",
];

const TIERS = ["Basic", "Premium", "VIP Custom"] as const;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function TemplateEditorModal({
  open,
  template,
  onClose,
  onSaved,
  onDeleted,
}: TemplateEditorModalProps) {
  const isEditing = Boolean(template);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] =
    useState<TemplateCategoryValue>("Traditional Khmer");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);

  const [khmerName, setKhmerName] = useState("");
  const [tier, setTier] = useState<"Basic" | "Premium" | "VIP Custom">(
    "Premium"
  );
  const [coupleEn, setCoupleEn] = useState("Sovann & Bopha");
  const [coupleKh, setCoupleKh] = useState("សុវណ្ណ & បុប្ផា");
  const [date, setDate] = useState("14 February 2027");
  const [venue, setVenue] = useState("Phnom Penh, Cambodia");
  const [description, setDescription] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (template) {
      setTitle(template.title);
      setSlug(template.slug);
      setCategory(template.category);
      setThumbnailUrl(template.thumbnail_url);
      setIsFeatured(template.is_featured);
      const cfg = template.demo_config_json ?? {};
      setKhmerName(cfg.khmerName ?? "");
      setTier(cfg.tier ?? "Premium");
      setCoupleEn(cfg.coupleEn ?? "Sovann & Bopha");
      setCoupleKh(cfg.coupleKh ?? "សុវណ្ណ & បុប្ផា");
      setDate(cfg.date ?? "14 February 2027");
      setVenue(cfg.venue ?? "Phnom Penh, Cambodia");
      setDescription(cfg.description ?? "");
    } else {
      setTitle("");
      setSlug("");
      setCategory("Traditional Khmer");
      setThumbnailUrl(null);
      setIsFeatured(false);
      setKhmerName("");
      setTier("Premium");
      setCoupleEn("Sovann & Bopha");
      setCoupleKh("សុវណ្ណ & បុប្ផា");
      setDate("14 February 2027");
      setVenue("Phnom Penh, Cambodia");
      setDescription("");
    }
  }, [open, template]);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase is not configured. Check your .env.local file.");
      return;
    }

    const cleanSlug = slugify(slug || title);
    if (!cleanSlug) {
      setError("Please provide a valid title or slug.");
      return;
    }

    const payload = {
      title: title.trim(),
      slug: cleanSlug,
      category,
      thumbnail_url: thumbnailUrl,
      is_featured: isFeatured,
      demo_config_json: {
        ...(template?.demo_config_json ?? {}),
        khmerName: khmerName.trim() || "គំរូធៀបការប្រណីត",
        tier,
        coupleEn: coupleEn.trim() || "Sovann & Bopha",
        coupleKh: coupleKh.trim() || "សុវណ្ណ & បុប្ផា",
        date: date.trim() || "14 February 2027",
        venue: venue.trim() || "Phnom Penh, Cambodia",
        description:
          description.trim() ||
          "Bilingual Khmer & English digital wedding invitation.",
        palette:
          template?.demo_config_json?.palette ??
          DEFAULT_PALETTES_BY_CATEGORY[category],
      },
    };

    setSaving(true);
    try {
      if (isEditing && template) {
        const { data, error: updateError } = await supabase
          .from("templates")
          .update(payload)
          .eq("id", template.id)
          .select()
          .single();

        if (updateError) throw updateError;
        onSaved(data as TemplateRow, false);
        onClose();
      } else {
        const { data, error: insertError } = await supabase
          .from("templates")
          .insert(payload)
          .select()
          .single();

        if (insertError) throw insertError;
        onSaved(data as TemplateRow, true);
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save template."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!template) return;
    const confirmed = window.confirm(
      `Delete template "${template.title}"? This cannot be undone.`
    );
    if (!confirmed) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setDeleting(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase
        .from("templates")
        .delete()
        .eq("id", template.id);
      if (deleteError) throw deleteError;
      onDeleted?.(template.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete template."
      );
    } finally {
      setDeleting(false);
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
        aria-label={isEditing ? "Edit Template" : "Add New Template"}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-gold/35 bg-ivory p-6 sm:p-8 shadow-2xl"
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
          <span>{isEditing ? "Edit Template" : "New Wedding Template"}</span>
        </div>

        <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal">
          {isEditing ? `Update ${template?.title}` : "Add Invitation Template"}
        </h3>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Title (English)
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!isEditing) {
                    setSlug(slugify(e.target.value));
                  }
                }}
                placeholder="Angkor Heritage"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Khmer Title
              </label>
              <input
                type="text"
                value={khmerName}
                onChange={(e) => setKhmerName(e.target.value)}
                placeholder="មរតកអង្គរ"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm font-khmer text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="angkor-heritage"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm font-mono text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as TemplateCategoryValue)
                }
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Package Tier
              </label>
              <select
                value={tier}
                onChange={(e) =>
                  setTier(e.target.value as "Basic" | "Premium" | "VIP Custom")
                }
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drag & Drop Thumbnail Upload */}
          <ImageDropzone
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            folder="templates"
            label="Template Thumbnail Image (Optional)"
            helperText="Drag & drop a cover image to Supabase Storage, or leave empty to use the built-in vector artwork"
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Intricate Khmer Kbach corner frames paired with classical Moul calligraphy..."
              className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Demo Couple (EN)
              </label>
              <input
                type="text"
                value={coupleEn}
                onChange={(e) => setCoupleEn(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Demo Couple (KH)
              </label>
              <input
                type="text"
                value={coupleKh}
                onChange={(e) => setCoupleKh(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2 text-sm font-khmer text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 rounded border-gold/40 accent-charcoal"
            />
            <span className="text-sm font-medium text-charcoal">
              Mark as Featured / Popular template
            </span>
          </label>

          <div className="pt-4 border-t border-gold/20 flex flex-wrap items-center justify-between gap-3">
            {isEditing && onDeleted ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || saving}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>Delete Template</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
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
                <span>{isEditing ? "Save Changes" : "Create Template"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
