"use client";

import { useState, useEffect } from "react";
import {
  X,
  Loader2,
  Plus,
  Trash2,
  Check,
  Minus,
  AlertCircle,
  Crown,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  normalizeFeaturesArray,
  type PricingFeatureItem,
  type PricingPackageRow,
} from "@/lib/supabase/types";

interface PricingEditorModalProps {
  open: boolean;
  pkg: PricingPackageRow | null;
  onClose: () => void;
  onSaved: (saved: PricingPackageRow, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}

export function PricingEditorModal({
  open,
  pkg,
  onClose,
  onSaved,
  onDeleted,
}: PricingEditorModalProps) {
  const isEditing = Boolean(pkg);

  const [nameEn, setNameEn] = useState("");
  const [nameKh, setNameKh] = useState("");
  const [price, setPrice] = useState("59");
  const [currency, setCurrency] = useState("USD");
  const [sortOrder, setSortOrder] = useState("1");
  const [isPopular, setIsPopular] = useState(false);
  const [features, setFeatures] = useState<PricingFeatureItem[]>([]);
  const [newFeatureLabel, setNewFeatureLabel] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (pkg) {
      setNameEn(pkg.name_en);
      setNameKh(pkg.name_kh);
      setPrice(String(pkg.price));
      setCurrency(pkg.currency || "USD");
      setSortOrder(String(pkg.sort_order ?? 1));
      setIsPopular(pkg.is_popular);
      setFeatures(normalizeFeaturesArray(pkg.features_array));
    } else {
      setNameEn("");
      setNameKh("");
      setPrice("49");
      setCurrency("USD");
      setSortOrder("4");
      setIsPopular(false);
      setFeatures([
        { label: "Bilingual Khmer & English Text", included: true },
        { label: "Google Maps Navigation", included: true },
        { label: "Digital RSVP & Guest Wishes", included: true },
      ]);
    }
    setNewFeatureLabel("");
  }, [open, pkg]);

  if (!open) return null;

  const addFeature = () => {
    const label = newFeatureLabel.trim();
    if (!label) return;
    setFeatures((prev) => [...prev, { label, included: true }]);
    setNewFeatureLabel("");
  };

  const toggleFeature = (index: number) => {
    setFeatures((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, included: !item.included } : item
      )
    );
  };

  const removeFeature = (index: number) => {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase is not configured. Check your .env.local file.");
      return;
    }

    const payload = {
      name_en: nameEn.trim(),
      name_kh: nameKh.trim(),
      price: Number(price) || 0,
      currency: currency.trim().toUpperCase() || "USD",
      sort_order: Number(sortOrder) || 0,
      is_popular: isPopular,
      features_array: features,
    };

    setSaving(true);
    try {
      if (isEditing && pkg) {
        const { data, error: updateError } = await supabase
          .from("pricing_packages")
          .update(payload)
          .eq("id", pkg.id)
          .select()
          .single();

        if (updateError) throw updateError;
        const row = data as PricingPackageRow;
        onSaved(
          {
            ...row,
            price: Number(row.price),
            features_array: normalizeFeaturesArray(row.features_array),
          },
          false
        );
        onClose();
      } else {
        const { data, error: insertError } = await supabase
          .from("pricing_packages")
          .insert(payload)
          .select()
          .single();

        if (insertError) throw insertError;
        const row = data as PricingPackageRow;
        onSaved(
          {
            ...row,
            price: Number(row.price),
            features_array: normalizeFeaturesArray(row.features_array),
          },
          true
        );
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save pricing package."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!pkg) return;
    const confirmed = window.confirm(
      `Delete pricing package "${pkg.name_en}"?`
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
        .from("pricing_packages")
        .delete()
        .eq("id", pkg.id);
      if (deleteError) throw deleteError;
      onDeleted?.(pkg.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete package."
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
        aria-label={isEditing ? "Edit Pricing Package" : "Add Pricing Package"}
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
          <Crown className="h-3 w-3" />
          <span>{isEditing ? "Edit Package" : "New Pricing Package"}</span>
        </div>

        <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal">
          {isEditing ? `Update ${pkg?.name_en}` : "Create Wedding Package"}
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
                Package Name (EN)
              </label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Premium"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Package Name (KH)
              </label>
              <input
                type="text"
                required
                value={nameKh}
                onChange={(e) => setNameKh(e.target.value)}
                placeholder="កញ្ចប់ប្រណីត"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm font-khmer text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Price
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="KHR">KHR (៛)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
              className="h-4 w-4 rounded border-gold/40 accent-charcoal"
            />
            <span className="text-sm font-medium text-charcoal">
              Highlight as Most Popular package
            </span>
          </label>

          {/* Features Editor */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
              Package Features (Click checkmark to toggle included/excluded)
            </label>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {features.map((feat, idx) => (
                <div
                  key={`${feat.label}-${idx}`}
                  className="flex items-center gap-2 rounded-xl border border-gold/25 bg-cream px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleFeature(idx)}
                    title={feat.included ? "Included" : "Not included"}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                      feat.included
                        ? "bg-gold/25 text-gold-dark"
                        : "bg-cream-dark text-muted"
                    }`}
                  >
                    {feat.included ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <input
                    type="text"
                    value={feat.label}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className={`flex-1 bg-transparent text-xs focus:outline-none ${
                      feat.included
                        ? "text-charcoal"
                        : "text-muted line-through"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => removeFeature(idx)}
                    aria-label="Remove feature"
                    className="text-muted hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newFeatureLabel}
                onChange={(e) => setNewFeatureLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
                placeholder="Add a feature line..."
                className="flex-1 rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={addFeature}
                className="inline-flex items-center gap-1 rounded-xl bg-charcoal px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-charcoal-soft"
              >
                <Plus className="h-3.5 w-3.5 text-gold" />
                <span>Add</span>
              </button>
            </div>
          </div>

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
                <span>Delete</span>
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
                <span>{isEditing ? "Save Package" : "Create Package"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
