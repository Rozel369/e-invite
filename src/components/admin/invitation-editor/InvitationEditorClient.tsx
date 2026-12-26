"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Globe,
  EyeOff,
  ExternalLink,
  Smartphone,
  X,
  User,
  Calendar,
  Images,
  Music,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Circle,
} from "lucide-react";
import type {
  InvitationGuestRow,
  InvitationRow,
  RsvpRow,
} from "@/lib/supabase/types";
import type { ParsedOrderPrefill } from "@/lib/invitations/order-parser";
import {
  createInvitationAction,
  setInvitationPublishedAction,
  updateInvitationAction,
} from "@/app/actions/invitations";
import {
  buildEmptyFormState,
  invitationRowToFormState,
  type InvitationFormState,
} from "./editor-helpers";
import { CoupleInfoTab } from "./CoupleInfoTab";
import { ScheduleBuilderTab } from "./ScheduleBuilderTab";
import { GalleryManagerTab } from "./GalleryManagerTab";
import { MusicKhqrTab } from "./MusicKhqrTab";
import { GuestsRsvpTab } from "./GuestsRsvpTab";
import { LivePhonePreview } from "./LivePhonePreview";
import { PublishChecklistModal } from "./PublishChecklistModal";

type EditorTab = "couple" | "schedule" | "gallery" | "media" | "guests";

interface InvitationEditorClientProps {
  mode: "create" | "edit";
  initialInvitation?: InvitationRow | null;
  orderPrefill?: ParsedOrderPrefill | null;
  initialRsvps?: RsvpRow[];
  initialGuests?: InvitationGuestRow[];
  guestTableMissing?: boolean;
}

export function InvitationEditorClient({
  mode,
  initialInvitation = null,
  orderPrefill = null,
  initialRsvps = [],
  initialGuests = [],
  guestTableMissing = false,
}: InvitationEditorClientProps) {
  const router = useRouter();
  const [invitationId, setInvitationId] = useState<string | undefined>(
    initialInvitation?.id
  );
  const [hasBeenPublishedBefore, setHasBeenPublishedBefore] = useState(
    Boolean(initialInvitation?.is_published)
  );
  const [form, setForm] = useState<InvitationFormState>(() =>
    initialInvitation
      ? invitationRowToFormState(initialInvitation)
      : buildEmptyFormState(orderPrefill)
  );
  const [slugTouched, setSlugTouched] = useState(
    Boolean(initialInvitation || orderPrefill?.slugSuggestion)
  );
  const [guests, setGuests] = useState<InvitationGuestRow[]>(initialGuests);

  const [activeTab, setActiveTab] = useState<EditorTab>("couple");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [previewOpenMobile, setPreviewOpenMobile] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [unpublishConfirmOpen, setUnpublishConfirmOpen] = useState(false);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const updateForm = (patch: Partial<InvitationFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setDirty(true);
    setStatusMessage(null);
  };

  const persistInvitation = async (publishTarget?: boolean): Promise<boolean> => {
    setErrorMessage(null);
    setWarningMessage(null);
    setStatusMessage(null);
    setSaving(true);

    const payload = {
      ...form,
      is_published:
        typeof publishTarget === "boolean" ? publishTarget : form.is_published,
      parents_groom: form.parents_groom || null,
      parents_bride: form.parents_bride || null,
      khmer_lunar_date: form.khmer_lunar_date || null,
      dress_code_kh: form.dress_code_kh || null,
      dress_code_en: form.dress_code_en || null,
      parking_info_kh: form.parking_info_kh || null,
      parking_info_en: form.parking_info_en || null,
      rsvp_deadline: form.rsvp_deadline || null,
      livestream_url: form.livestream_url || null,
      thank_you_kh: form.thank_you_kh || null,
      thank_you_en: form.thank_you_en || null,
      map_embed_url: form.map_embed_url || null,
      map_direct_url: form.map_direct_url || null,
      music_url: form.music_url || null,
      music_title: form.music_title || null,
      khqr_usd_url: form.khqr_usd_url || null,
      khqr_khr_url: form.khqr_khr_url || null,
      bank_account_usd: form.bank_account_usd || null,
      bank_account_khr: form.bank_account_khr || null,
    };

    if (!invitationId) {
      const res = await createInvitationAction(payload, {
        orderId: orderPrefill?.orderId ?? null,
      });
      setSaving(false);

      if (!res.ok || !res.data) {
        setErrorMessage(res.error || "Failed to create invitation.");
        return false;
      }

      setInvitationId(res.data.id);
      setForm(invitationRowToFormState(res.data));
      setDirty(false);
      if (res.data.is_published) setHasBeenPublishedBefore(true);
      if (res.warning) setWarningMessage(res.warning);
      setStatusMessage(
        res.data.is_published
          ? "Invitation created and published!"
          : "Draft created successfully."
      );
      router.replace(`/admin/invitations/${res.data.id}`);
      return true;
    }

    const res = await updateInvitationAction(invitationId, payload);
    setSaving(false);

    if (!res.ok || !res.data) {
      setErrorMessage(res.error || "Failed to save invitation.");
      return false;
    }

    setForm(invitationRowToFormState(res.data));
    setDirty(false);
    if (res.data.is_published) setHasBeenPublishedBefore(true);
    setStatusMessage(
      publishTarget === true
        ? "Saved and published live!"
        : publishTarget === false
        ? "Invitation unpublished (moved to Draft)."
        : "Changes saved."
    );
    return true;
  };

  const handlePublishClick = () => {
    if (!hasBeenPublishedBefore) {
      setChecklistOpen(true);
      return;
    }
    void persistInvitation(true);
  };

  const handleConfirmUnpublish = async () => {
    setUnpublishConfirmOpen(false);
    if (invitationId && !dirty) {
      setSaving(true);
      const res = await setInvitationPublishedAction(invitationId, false);
      setSaving(false);
      if (res.ok && res.data) {
        setForm(invitationRowToFormState(res.data));
        setStatusMessage("Invitation unpublished (moved to Draft).");
        return;
      }
      setErrorMessage(res.error || "Failed to unpublish.");
      return;
    }
    await persistInvitation(false);
  };

  const tabs: { id: EditorTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "couple", label: "Couple info", icon: User },
    { id: "schedule", label: "Schedule", icon: Calendar },
    { id: "gallery", label: "Gallery", icon: Images },
    { id: "media", label: "Music + KHQR", icon: Music },
    { id: "guests", label: "Guests + RSVP", icon: Users },
  ];

  const coupleTitle =
    form.groom_en || form.bride_en
      ? `${form.groom_en || "..."} & ${form.bride_en || "..."}`
      : mode === "create"
      ? "New Live Invitation"
      : "Edit Invitation";

  return (
    <div className="min-h-screen bg-cream text-charcoal">
      {/* Top Sticky Editor Toolbar */}
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory/95 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/admin"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-cream text-charcoal hover:border-gold"
              title="Back to Admin"
              aria-label="Back to Admin"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-base sm:text-lg font-semibold text-emerald truncate">
                  {coupleTitle}
                </h1>
                <span
                  className={`hidden sm:inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    form.is_published
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {form.is_published ? "Published" : "Draft"}
                </span>
                {dirty && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 shrink-0">
                    <Circle className="h-2 w-2 fill-amber-600 text-amber-600" />
                    <span className="hidden sm:inline">Unsaved</span>
                  </span>
                )}
              </div>
              <p className="font-mono text-[10px] text-muted truncate">
                /i/{form.slug || "unsaved"} • {form.package_tier}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpenMobile(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-cream px-3 py-2 text-xs font-semibold text-charcoal"
            >
              <Smartphone className="h-3.5 w-3.5 text-gold-dark" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            {form.is_published && form.slug && (
              <a
                href={`/i/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-gold"
              >
                <ExternalLink className="h-3.5 w-3.5 text-gold-dark" />
                <span>Open Live</span>
              </a>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => void persistInvitation()}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald/30 bg-ivory px-3.5 py-2 text-xs font-semibold text-emerald hover:bg-cream disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{form.is_published ? "Save" : "Save Draft"}</span>
            </button>

            {form.is_published ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => setUnpublishConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-800 px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-stone-700 disabled:opacity-60"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Unpublish</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handlePublishClick}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-4 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60"
              >
                <Globe className="h-3.5 w-3.5 text-gold-light" />
                <span>Publish</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Layout */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        {/* Feedback banners */}
        <div className="space-y-2 mb-5">
          {statusMessage && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
          {warningMessage && (
            <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" />
              <span>{warningMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-900">
              <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
          {/* LEFT: Tabbed Editor */}
          <section className="min-w-0 space-y-5">
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? "bg-charcoal text-gold-light shadow-sm"
                        : "bg-ivory border border-gold/25 text-charcoal/80 hover:border-gold"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 text-gold" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[28px] border border-gold/25 bg-ivory p-4 sm:p-6 shadow-xs">
              {activeTab === "couple" && (
                <CoupleInfoTab
                  form={form}
                  invitationId={invitationId}
                  onChange={updateForm}
                  slugTouched={slugTouched}
                  onSlugTouched={() => setSlugTouched(true)}
                  orderNotesSummary={orderPrefill?.notesSummary}
                />
              )}
              {activeTab === "schedule" && (
                <ScheduleBuilderTab form={form} onChange={updateForm} />
              )}
              {activeTab === "gallery" && (
                <GalleryManagerTab form={form} onChange={updateForm} />
              )}
              {activeTab === "media" && (
                <MusicKhqrTab form={form} onChange={updateForm} />
              )}
              {activeTab === "guests" && (
                <GuestsRsvpTab
                  invitationId={invitationId}
                  form={form}
                  rsvps={initialRsvps}
                  initialGuests={guests}
                  guestTableMissing={guestTableMissing}
                  onGuestsChange={setGuests}
                />
              )}
            </div>
          </section>

          {/* RIGHT: Live Phone Preview (desktop sticky) */}
          <aside className="hidden lg:block sticky top-20">
            <LivePhonePreview form={form} />
          </aside>
        </div>
      </main>

      {/* Mobile Collapsible Phone Preview Drawer */}
      {previewOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto"
          onClick={() => setPreviewOpenMobile(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[390px] rounded-3xl border border-gold/30 bg-cream p-3 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-semibold text-charcoal">
                Live Phone Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpenMobile(false)}
                aria-label="Close preview"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 bg-ivory text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <LivePhonePreview form={form} />
          </div>
        </div>
      )}

      {/* Pre-Publish Checklist Modal */}
      <PublishChecklistModal
        open={checklistOpen}
        form={form}
        publishing={saving}
        onClose={() => setChecklistOpen(false)}
        onConfirmPublish={() => {
          setChecklistOpen(false);
          void persistInvitation(true);
        }}
      />

      {/* Unpublish Confirmation Dialog */}
      {unpublishConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setUnpublishConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-gold/30 bg-ivory p-6 shadow-2xl space-y-4"
          >
            <h3 className="font-serif text-xl font-semibold text-charcoal">
              Unpublish Invitation?
            </h3>
            <p className="text-xs text-muted leading-relaxed">
              Moving <code className="font-mono">/i/{form.slug}</code> back to
              Draft will immediately hide it from guests until you publish again.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUnpublishConfirmOpen(false)}
                className="rounded-full border border-gold/30 px-4 py-2 text-xs font-semibold text-charcoal"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmUnpublish()}
                className="rounded-full bg-stone-800 px-4 py-2 text-xs font-semibold text-ivory hover:bg-stone-700"
              >
                Unpublish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
