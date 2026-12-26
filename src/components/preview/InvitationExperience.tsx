"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CalendarPlus,
  MapPin,
  ExternalLink,
  Heart,
  QrCode,
  CheckCircle2,
  Sparkles,
  Users,
  MessageSquareHeart,
  Shirt,
  Car,
  Clock,
  Video,
  Type,
  Crown,
  Globe,
  ClipboardList,
  Images,
} from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { BRAND } from "@/lib/brand";
import { submitRsvpAction } from "@/app/actions/rsvps";
import {
  DEMO_GALLERY_PHOTOS,
  INITIAL_DEMO_WISHES,
  type DemoGalleryPhoto,
  type GuestWish,
  type PreviewTemplateConfig,
  type SampleCouple,
  type ScheduleEvent,
} from "@/data/preview-templates";
import { getTierPolicy } from "@/lib/pricing/tiers";
import { CoverOverlay } from "./CoverOverlay";
import { MusicPlayerToggle } from "./MusicPlayerToggle";
import { KhqrGiftModal } from "./KhqrGiftModal";
import { PhotoGalleryMasonry } from "./PhotoGalleryMasonry";

interface InvitationExperienceProps {
  template: PreviewTemplateConfig;
  couple: SampleCouple;
  viewportMode: "mobile" | "desktop";
  coverOpen: boolean;
  onOpenCover: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  isDemo?: boolean;
  liveInvitationId?: string;
  invitedGuestName?: string | null;
  galleryPhotos?: DemoGalleryPhoto[];
  khqrUsdUrl?: string | null;
  khqrKhrUrl?: string | null;
  musicUrl?: string | null;
  elderMode?: boolean;
  showInlineElderToggle?: boolean;
  containModals?: boolean;
  lang?: SiteLang;
}

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function parseCoupleIsoDate(isoCompact: string): number {
  const y = Number(isoCompact.slice(0, 4));
  const m = Number(isoCompact.slice(4, 6)) - 1;
  const d = Number(isoCompact.slice(6, 8));
  return Date.UTC(y, m, d, 1, 0, 0);
}

function getSyncedEventDates(event: ScheduleEvent, couple: SampleCouple) {
  const datePrefix = couple.isoStart.slice(0, 8);
  return {
    startUtc: `${datePrefix}${event.startUtc.slice(8)}`,
    endUtc: `${datePrefix}${event.endUtc.slice(8)}`,
  };
}

function downloadIcsEvent(event: ScheduleEvent, couple: SampleCouple) {
  const { startUtc, endUtc } = getSyncedEventDates(event, couple);
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Anhcheunh//Wedding//EN",
    "BEGIN:VEVENT",
    `DTSTART:${startUtc}`,
    `DTEND:${endUtc}`,
    `SUMMARY:${couple.groomEn} & ${couple.brideEn} — ${event.title}`,
    `DESCRIPTION:${event.description}`,
    `LOCATION:${event.location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${couple.groomEn}-${couple.brideEn}-${event.id}.ics`.toLowerCase();
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function InvitationExperience({
  template,
  couple,
  viewportMode,
  coverOpen,
  onOpenCover,
  musicPlaying,
  onToggleMusic,
  isDemo = true,
  liveInvitationId,
  invitedGuestName = null,
  galleryPhotos,
  khqrUsdUrl = null,
  khqrKhrUrl = null,
  musicUrl = null,
  elderMode: controlledElderMode,
  showInlineElderToggle = true,
  containModals,
  lang = "kh",
}: InvitationExperienceProps) {
  const { theme } = template;
  const isKh = lang === "kh";
  const isVip = template.tier === "VIP Custom";
  const isCompact = viewportMode === "mobile";
  const [internalElderMode, setInternalElderMode] = useState(false);
  const elderMode = controlledElderMode ?? internalElderMode;
  const [hideInlinePill, setHideInlinePill] = useState(false);
  const tierPolicy = getTierPolicy(template.tier);
  const effectiveInvitedGuest =
    tierPolicy.includesPersonalizedGuestUrl && invitedGuestName
      ? invitedGuestName.trim().slice(0, 100)
      : null;
  const activeGallery =
    galleryPhotos && galleryPhotos.length > 0
      ? galleryPhotos
      : isDemo
      ? template.gallery || DEMO_GALLERY_PHOTOS
      : [];

  // Live countdown — null until hydrated so 00/00/00/00 never flashes
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  // RSVP Form State — no pre-selected attendance or guest count
  const [guestName, setGuestName] = useState(effectiveInvitedGuest ?? "");
  const [rsvpPhone, setRsvpPhone] = useState("");
  const [attendance, setAttendance] = useState<"attending" | "declined" | "">(
    ""
  );
  const [guestCount, setGuestCount] = useState<number | null>(null);
  const [wishesText, setWishesText] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpFieldErrors, setRsvpFieldErrors] = useState<{
    name?: string;
    attendance?: string;
    guestCount?: string;
    phone?: string;
  }>({});
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [wishesList, setWishesList] = useState<GuestWish[]>(
    isDemo ? INITIAL_DEMO_WISHES : []
  );

  // KHQR Gift Modal State
  const [khqrOpen, setKhqrOpen] = useState(false);

  // Calendar confirmation feedback
  const [addedEventId, setAddedEventId] = useState<string | null>(null);

  useEffect(() => {
    const targetMs = parseCoupleIsoDate(couple.isoStart);
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    const frame = window.requestAnimationFrame(tick);
    const id = setInterval(tick, 1000);
    return () => {
      window.cancelAnimationFrame(frame);
      clearInterval(id);
    };
  }, [couple.isoStart]);

  const handleAddToCalendar = (event: ScheduleEvent) => {
    downloadIcsEvent(event, couple);
    setAddedEventId(event.id);
    setTimeout(() => setAddedEventId(null), 2600);
  };

  const handleAddVenueToCalendar = () => {
    const venueEvent: ScheduleEvent = {
      id: "wedding-day",
      time: "",
      title: "Wedding Celebration",
      khmerTitle: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
      location: `${template.venueName}, ${template.venueAddress}`,
      description: `${couple.groomEn} & ${couple.brideEn} — ${template.venueName}`,
      startUtc: couple.isoStart,
      endUtc: couple.isoEnd,
    };
    downloadIcsEvent(venueEvent, couple);
    setAddedEventId("venue-main");
    setTimeout(() => setAddedEventId(null), 2600);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError(null);

    const nextErrors: {
      name?: string;
      attendance?: string;
      guestCount?: string;
      phone?: string;
    } = {};

    if (!guestName.trim()) {
      nextErrors.name = isKh
        ? "សូមបញ្ចូលឈ្មោះរបស់អ្នក / Please enter your name."
        : "Please enter your name / សូមបញ្ចូលឈ្មោះរបស់អ្នក។";
    }
    if (attendance !== "attending" && attendance !== "declined") {
      nextErrors.attendance = isKh
        ? "សូមជ្រើសរើសស្ថានភាពចូលរួម / Please select your attendance."
        : "Please select whether you will attend / សូមជ្រើសរើសស្ថានភាពចូលរួម។";
    }
    if (attendance === "attending" && guestCount === null) {
      nextErrors.guestCount = isKh
        ? "សូមជ្រើសរើសចំនួនភ្ញៀវ / Please select the number of guests."
        : "Please select the number of guests / សូមជ្រើសរើសចំនួនភ្ញៀវ។";
    }
    if (rsvpPhone.trim().length > 24) {
      nextErrors.phone = isKh
        ? "លេខទូរស័ព្ទ / Telegram មិនត្រូវលើស ២៤ តួអក្សរទេ / Max 24 characters."
        : "Phone / Telegram must be 24 characters or fewer.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setRsvpFieldErrors(nextErrors);
      setRsvpError(
        isKh
          ? "សូមបំពេញព័ត៌មានដែលត្រូវការខាងក្រោម / Please complete the required fields below."
          : "Please complete the required fields below / សូមបំពេញព័ត៌មានដែលត្រូវការ។"
      );
      return;
    }

    setRsvpFieldErrors({});
    const resolvedAttendance = attendance as "attending" | "declined";
    const resolvedCount =
      resolvedAttendance === "attending" ? (guestCount as number) : 0;

    if (!isDemo && liveInvitationId) {
      setRsvpSubmitting(true);
      const res = await submitRsvpAction({
        invitationId: liveInvitationId,
        guestName: guestName.trim(),
        status: resolvedAttendance,
        guestCount: resolvedCount,
        phone: rsvpPhone.trim() || undefined,
        wishMessage: wishesText.trim() || undefined,
        invitedGuestLabel: effectiveInvitedGuest ?? undefined,
        website: honeypot,
      });
      setRsvpSubmitting(false);

      if (!res.ok) {
        setRsvpError(
          res.error ?? "Unable to save your RSVP right now. Please try again."
        );
        return;
      }

      setRsvpSubmitted(true);
      setGuestName("");
      setRsvpPhone("");
      setAttendance("");
      setGuestCount(null);
      setWishesText("");
      return;
    }

    // Demo preview local-only submission (clearly labelled as demo — never persisted)
    const newWish: GuestWish = {
      id: `w-${Date.now()}`,
      name: guestName.trim(),
      status: resolvedAttendance,
      guests: resolvedCount,
      message:
        wishesText.trim() ||
        "Wishing you a joyful and blessed wedding day together!",
      timestamp: "Demo entry (not saved)",
    };

    setWishesList((prev) => [newWish, ...prev]);
    setRsvpSubmitted(true);
    setGuestName("");
    setRsvpPhone("");
    setAttendance("");
    setGuestCount(null);
    setWishesText("");
  };

  const sectionPad = isCompact ? "px-5 py-12" : "px-8 sm:px-14 py-16";

  return (
    <div
      style={{ backgroundColor: theme.pageBg }}
      className="relative h-full w-full flex flex-col overflow-hidden"
    >
      <div
        tabIndex={0}
        onScroll={(e) => {
          if (!showInlineElderToggle) return;
          setHideInlinePill(e.currentTarget.scrollTop > 120);
        }}
        style={{
          backgroundColor: theme.pageBg,
          color: theme.text,
        }}
        className={`relative flex-1 min-h-0 w-full overflow-y-auto no-scrollbar scroll-smooth scroll-pt-14 select-none touch-pan-y focus:outline-none ${
          elderMode ? "text-[17px] leading-relaxed" : ""
        }`}
      >
        {/* Standalone live invitation Large-Text toggle (auto-hides on scroll so it never overlaps fields) */}
        {coverOpen && showInlineElderToggle && !hideInlinePill && (
          <div className="sticky top-0 z-20 flex justify-end px-3 pt-2.5 pb-1 pointer-events-none">
            <button
              type="button"
              onClick={() => setInternalElderMode((prev) => !prev)}
              aria-pressed={elderMode}
              style={{
                backgroundColor: elderMode ? theme.buttonBg : theme.cardBg,
                color: elderMode ? theme.buttonText : theme.text,
                borderColor: theme.border,
              }}
              className="pointer-events-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-md transition-opacity hover:scale-105"
            >
              <Type className="h-3.5 w-3.5" />
              <span className="font-khmer">
                {elderMode
                  ? isKh
                    ? "អក្សរធម្មតា / Normal"
                    : "Normal"
                  : isKh
                  ? "អក្សរធំ / Large Text"
                  : "Large Text"}
              </span>
            </button>
          </div>
        )}

        {/* Animated Cover Overlay */}
        <CoverOverlay
          template={template}
          couple={couple}
          isOpen={coverOpen}
          onOpen={onOpenCover}
          invitedGuestName={effectiveInvitedGuest}
          isDemo={isDemo}
        />

      {/* MAIN INVITATION CONTENT */}
      <div className="relative">
        {/* 1. HERO & LIVE COUNTDOWN */}
        <section
          className={`relative overflow-hidden text-center ${
            isCompact ? "px-5 pt-14 pb-12" : "px-10 pt-20 pb-16"
          }`}
        >
          {/* Theme-specific Ambient Background */}
          {theme.isDark && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle at 50% 18%, ${theme.accent}2E, transparent 65%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />
          )}
          {template.coverStyle === "arch" && !theme.isDark && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-52 w-52 rounded-full bg-[#E8C5B8]/40 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 -left-12 h-52 w-52 rounded-full bg-[#DFB7A8]/35 blur-3xl"
              />
            </>
          )}

          <div
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surfaceBg,
            }}
            className={`relative mx-auto max-w-2xl border p-7 sm:p-11 ${
              template.coverStyle === "arch"
                ? "rounded-t-[160px] rounded-b-[28px]"
                : template.coverStyle === "envelope"
                ? "rounded-none"
                : "rounded-[28px]"
            }`}
          >
            {/* Decorative Inner Border for Curtain/Traditional themes */}
            {template.coverStyle === "curtain" && (
              <div
                style={{ borderColor: theme.border }}
                className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed opacity-70"
              />
            )}

            <div className="relative z-10">
              {effectiveInvitedGuest && (
                <div
                  style={{
                    backgroundColor: theme.accentSoft,
                    borderColor: theme.border,
                    color: theme.accent,
                  }}
                  className="mb-4 inline-flex flex-col rounded-2xl border px-4 py-2 text-xs"
                >
                  <span className="font-khmer text-xs">សូមគោរពអញ្ជើញ</span>
                  <span className="font-serif text-sm font-semibold" style={{ color: theme.text }}>
                    {effectiveInvitedGuest}
                  </span>
                </div>
              )}
              <p
                style={{ color: theme.accent }}
                className="font-khmer-display text-xs sm:text-sm tracking-wide"
              >
                សិរីមង្គលអាពាហ៍ពិពាហ៍
              </p>
              <p
                style={{ color: theme.muted }}
                className={`mt-1.5 ${
                  isKh ? "font-khmer text-xs" : "text-[11px] uppercase tracking-[0.2em]"
                }`}
              >
                {isKh
                  ? "សូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា"
                  : "Together With Their Families, Kindly Request Your Honor"}
              </p>

              {/* Monogram Badge */}
              <div
                style={{
                  borderColor: theme.accent,
                  backgroundColor: theme.accentSoft,
                  color: theme.accent,
                }}
                className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-full border font-serif text-xl italic"
              >
                {couple.monogram}
              </div>

              <h1
                className={`mt-5 font-serif font-medium tracking-wide leading-tight ${
                  isCompact ? "text-3xl" : "text-4xl sm:text-5xl"
                }`}
              >
                {couple.groomEn} &amp; {couple.brideEn}
              </h1>
              <p
                style={{ color: theme.accent }}
                className="mt-1.5 font-khmer text-base font-medium"
              >
                {couple.groomKh} &amp; {couple.brideKh}
              </p>

              {/* Parents Blessing */}
              {(couple.parentsGroom || couple.parentsBride) && (
                <div
                  style={{ borderColor: theme.border, color: theme.muted }}
                  className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-y py-4 text-xs"
                >
                  {couple.parentsGroom && (
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider font-medium">
                        Groom&apos;s Parents
                      </span>
                      <span style={{ color: theme.text }} className="font-medium font-khmer">
                        {couple.parentsGroom}
                      </span>
                    </div>
                  )}
                  {couple.parentsBride && (
                    <div>
                      <span className="block text-[11px] uppercase tracking-wider font-medium">
                        Bride&apos;s Parents
                      </span>
                      <span style={{ color: theme.text }} className="font-medium font-khmer">
                        {couple.parentsBride}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <p className="mt-5 text-sm font-semibold tracking-wider uppercase">
                {couple.dateDisplay}
              </p>
              <p
                style={{ color: theme.muted }}
                className="font-khmer text-xs mt-1"
              >
                {couple.khmerDate}
              </p>
              {template.khmerLunarDate && (
                <p
                  style={{ color: theme.accent }}
                  className="font-khmer text-[11px] mt-1"
                >
                  {template.khmerLunarDate}
                </p>
              )}

              {/* Live Countdown Strip — skeleton until hydrated + Khmer units + crisp contrast */}
              <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
                {[
                  { en: "Days", kh: "ថ្ងៃ", value: countdown?.days },
                  { en: "Hrs", kh: "ម៉ោង", value: countdown?.hours },
                  { en: "Min", kh: "នាទី", value: countdown?.minutes },
                  { en: "Sec", kh: "វិនាទី", value: countdown?.seconds },
                ].map((unit) => (
                  <div
                    key={unit.en}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    }}
                    className="rounded-2xl border py-3 px-1.5"
                  >
                    {unit.value === undefined ? (
                      <div
                        aria-hidden="true"
                        className="mx-auto my-1 h-6 w-8 rounded bg-gold/25 animate-pulse"
                      />
                    ) : (
                      <div
                        style={{ color: theme.accent }}
                        className="font-serif text-xl sm:text-2xl font-semibold tabular-nums"
                      >
                        {String(unit.value).padStart(2, "0")}
                      </div>
                    )}
                    <div
                      style={{ color: theme.muted }}
                      className="text-[11px] font-semibold uppercase tracking-wider mt-0.5 leading-tight"
                    >
                      {unit.en}
                    </div>
                    <div
                      style={{ color: theme.text }}
                      className="font-khmer text-[11px] opacity-80 leading-tight mt-0.5"
                    >
                      {unit.kh}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* VIP-Only Concierge Suite Strip — visually demonstrates $119 vs $59 value right in the demo */}
          {isVip && (
            <div
              style={{
                borderColor: theme.accent,
                backgroundColor: theme.cardBg,
              }}
              className="mx-auto mt-6 max-w-2xl rounded-2xl border p-4 sm:p-5 text-left shadow-sm vip-shimmer-card"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  style={{ color: theme.accent }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh
                      ? "លក្ខណៈពិសេសសម្រាប់កញ្ចប់ VIP Custom ($119)"
                      : "VIP Custom Concierge Suite ($119)"}
                  </span>
                </span>
                <span
                  style={{
                    backgroundColor: theme.accentSoft,
                    color: theme.accent,
                    borderColor: theme.border,
                  }}
                  className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider shrink-0"
                >
                  Exclusive
                </span>
              </div>
              <div className={`grid gap-2.5 text-xs ${isCompact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
                {[
                  {
                    icon: Globe,
                    kh: "ដែនផ្ទាល់ខ្លួន .com",
                    en: "Custom .com Domain",
                  },
                  {
                    icon: Crown,
                    kh: "និមិត្តសញ្ញា Crest",
                    en: "Bespoke Crest Seal",
                  },
                  {
                    icon: ClipboardList,
                    kh: "កំណត់តុ & RSVP អាទិភាព",
                    en: "Seating & Priority RSVP",
                  },
                  {
                    icon: Images,
                    kh: "រូបភាព HD មិនកំណត់",
                    en: "Unlimited HD Gallery",
                  },
                ].map((perk) => {
                  const Icon = perk.icon;
                  return (
                    <div
                      key={perk.en}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        borderColor: theme.border,
                      }}
                      className="rounded-xl border px-2.5 py-2 flex items-center gap-2"
                    >
                      <Icon
                        style={{ color: theme.accent }}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className={`font-medium leading-snug ${isKh ? "font-khmer text-[11px]" : "text-[11px]"}`}>
                        {isKh ? perk.kh : perk.en}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* 2. COUPLE STORY TIMELINE */}
        {template.story.length > 0 && (
          <section
            style={{ borderColor: theme.border }}
            className={`border-t ${sectionPad}`}
          >
            <div className="mx-auto max-w-2xl">
              <div className="text-center">
                <p
                  style={{ color: theme.accent }}
                  className="font-khmer text-xs font-semibold uppercase tracking-widest"
                >
                  ដំណើរស្នេហារបស់យើង • Our Love Story
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium">
                  Every Chapter Led to You
                </h2>
              </div>

              <div className="relative mt-9 space-y-6">
                {/* Vertical Timeline Rail */}
                <div
                  style={{ backgroundColor: theme.border }}
                  className="pointer-events-none absolute left-4 top-2 bottom-2 w-px"
                />

                {template.story.map((item, idx) => (
                  <motion.div
                    key={`${item.year}-${item.title}-${idx}`}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    className="relative pl-11"
                  >
                    <span
                      style={{
                        backgroundColor: theme.accent,
                        boxShadow: `0 0 0 4px ${theme.pageBg}`,
                      }}
                      className="absolute left-2.5 top-5 h-3 w-3 rounded-full"
                    />
                    <div
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.border,
                      }}
                      className="rounded-2xl border p-5"
                    >
                      <span
                        style={{
                          backgroundColor: theme.accentSoft,
                          color: theme.accent,
                        }}
                        className="inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-wider"
                      >
                        {item.year}
                      </span>
                      {item.photoUrl && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-gold/20">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.photoUrl}
                            alt={item.title || item.khmerTitle}
                            loading="lazy"
                            className="h-44 w-full object-cover"
                          />
                        </div>
                      )}
                      <h3
                        className={`mt-2.5 font-semibold ${
                          isKh ? "font-khmer text-base" : "font-serif text-lg"
                        }`}
                      >
                        {isKh ? item.khmerTitle || item.title : item.title || item.khmerTitle}
                      </h3>
                      {(isKh ? item.title : item.khmerTitle) && (
                        <p
                          style={{ color: theme.accent }}
                          className={`text-xs mt-0.5 ${isKh ? "" : "font-khmer"}`}
                        >
                          {isKh ? item.title : item.khmerTitle}
                        </p>
                      )}
                      <p
                        style={{ color: theme.muted }}
                        className={`mt-2 leading-relaxed ${
                          elderMode ? "text-sm" : "text-xs sm:text-sm"
                        } ${isKh ? "font-khmer" : ""}`}
                      >
                        {isKh && item.descriptionKh
                          ? item.descriptionKh
                          : item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. EVENT SCHEDULE + ADD TO CALENDAR */}
        <section
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.border,
          }}
          className={`border-t ${sectionPad}`}
        >
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p
                style={{ color: theme.accent }}
                className="font-khmer text-xs font-semibold uppercase tracking-widest"
              >
                កម្មវិធីសិរីមង្គល • Wedding Schedule
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium">
                Ceremony &amp; Reception
              </h2>
            </div>

            <div
              className={`mt-9 grid gap-5 ${
                isCompact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
              }`}
            >
              {template.schedule.map((event) => {
                const isAdded = addedEventId === event.id;
                return (
                  <div
                    key={event.id}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    }}
                    className="flex flex-col justify-between rounded-2xl border p-5"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <Calendar
                          style={{ color: theme.accent }}
                          className="h-4 w-4 shrink-0"
                        />
                        <span style={{ color: theme.accent }}>{event.time}</span>
                      </div>
                      <h3
                        className={`mt-3 font-semibold leading-snug ${
                          isKh ? "font-khmer text-base" : "font-serif text-lg"
                        }`}
                      >
                        {isKh ? event.khmerTitle : event.title}
                      </h3>
                      <p
                        style={{ color: theme.accent }}
                        className={`text-xs mt-1 ${isKh ? "" : "font-khmer"}`}
                      >
                        {isKh ? event.title : event.khmerTitle}
                      </p>
                      <p
                        style={{ color: theme.muted }}
                        className={`mt-2.5 leading-relaxed ${
                          elderMode ? "text-sm" : "text-xs"
                        } ${isKh ? "font-khmer" : ""}`}
                      >
                        {isKh && event.descriptionKh
                          ? event.descriptionKh
                          : event.description}
                      </p>
                      <div
                        style={{ color: theme.muted }}
                        className="mt-3 flex items-start gap-1.5 text-[11px]"
                      >
                        <MapPin
                          style={{ color: theme.accent }}
                          className="h-3.5 w-3.5 shrink-0 mt-0.5"
                        />
                        <span>{event.location}</span>
                      </div>
                      {event.mapDirectUrl &&
                        event.mapDirectUrl !== template.mapDirectUrl && (
                          <a
                            href={event.mapDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: theme.accent }}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="font-khmer">
                              {isKh ? "មើលផែនទីពិធីនេះ" : "Open Event Map"}
                            </span>
                          </a>
                        )}
                    </div>

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => handleAddToCalendar(event)}
                        style={{
                          backgroundColor: theme.buttonBg,
                          color: theme.buttonText,
                        }}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                      >
                        <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isAdded
                            ? isKh
                              ? "បានរក្សាទុក (.ics)"
                              : "Saved (.ics)"
                            : isKh
                            ? "រក្សាទុកក្នុងប្រតិទិន"
                            : "Add to Calendar"}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3.5. EDITORIAL MASONRY PHOTO GALLERY + LIGHTBOX */}
        {activeGallery.length > 0 && (
          <section
            style={{ borderColor: theme.border }}
            className={`border-t ${sectionPad}`}
          >
            <div className="mx-auto max-w-2xl">
              <div className="text-center mb-8">
                <p
                  style={{ color: theme.accent }}
                  className="font-khmer text-xs font-semibold uppercase tracking-widest"
                >
                  កម្រងរូបភាពអនុស្សាវរីយ៍ • Photo Gallery
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium">
                  Cherished Moments
                </h2>
              </div>

              <PhotoGalleryMasonry
                photos={activeGallery}
                isDemo={isDemo}
                accentColor={theme.accent}
                cardBg={theme.cardBg}
                borderColor={theme.border}
                textColor={theme.text}
                mutedColor={theme.muted}
              />
            </div>
          </section>
        )}

        {/* 4. EMBEDDED MAP LOCATION */}
        <section
          style={{ borderColor: theme.border }}
          className={`border-t ${sectionPad}`}
        >
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p
                style={{ color: theme.accent }}
                className="font-khmer text-xs font-semibold uppercase tracking-widest"
              >
                ទីតាំងប្រារព្ធពិធី • Venue Map
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium">
                {template.venueName}
              </h2>
              <p
                style={{ color: theme.muted }}
                className="mt-1.5 text-xs sm:text-sm"
              >
                {template.venueAddress}
              </p>
            </div>

            <div
              style={{
                borderColor: theme.border,
                backgroundColor: theme.cardBg,
              }}
              className="mt-7 overflow-hidden rounded-3xl border shadow-sm"
            >
              {/* Tappable illustrated map for demo; real Google Maps iframe for live invitations */}
              {isDemo || !template.mapEmbedUrl ? (
                <a
                  href={template.mapDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${isKh ? "បើកផែនទី" : "Open map for"} ${template.venueName}`}
                  className="group relative block h-52 sm:h-60 w-full overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/demo/phnom-penh-map.jpg"
                    alt={`Illustrated map pin for ${template.venueName}`}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2E27]/35 via-transparent to-[#0F2E27]/10" />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald text-gold-light shadow-lg ring-4 ring-ivory/85 transition-transform duration-300 group-hover:scale-110">
                      <MapPin className="h-5 w-5" />
                    </span>
                  </div>
                </a>
              ) : (
                <iframe
                  title={`Map of ${template.venueName}`}
                  src={template.mapEmbedUrl}
                  className="h-60 sm:h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )}
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2.5 text-left min-w-0">
                  <span
                    style={{
                      backgroundColor: theme.accentSoft,
                      color: theme.accent,
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  >
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{template.venueName}</p>
                    <p
                      style={{ color: theme.muted }}
                      className="text-xs"
                    >
                      {template.venueAddress}
                    </p>
                  </div>
                </div>
                {/* Single venue action row: Open Google Maps + Add to Calendar */}
                <div
                  className={`grid gap-2.5 ${
                    isCompact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
                  }`}
                >
                  <a
                    href={template.mapDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      backgroundColor: theme.buttonBg,
                      color: theme.buttonText,
                    }}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold whitespace-nowrap transition-opacity hover:opacity-90 ${
                      isKh ? "font-khmer" : ""
                    }`}
                  >
                    <span>{isKh ? "បើក Google Maps" : "Open Google Maps"}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={handleAddVenueToCalendar}
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceBg,
                      color: theme.text,
                    }}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold whitespace-nowrap transition-opacity hover:opacity-90 ${
                      isKh ? "font-khmer" : ""
                    }`}
                  >
                    <CalendarPlus
                      style={{ color: theme.accent }}
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span>
                      {addedEventId === "venue-main"
                        ? isKh
                          ? "បានរក្សាទុក (.ics)"
                          : "Saved (.ics)"
                        : isKh
                        ? "រក្សាទុកក្នុងប្រតិទិន"
                        : "Add to Calendar"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4.5. PRACTICAL WEDDING INFO: Dress Code, Parking, RSVP Deadline, Livestream */}
        {(template.dressCodeKh ||
          template.dressCodeEn ||
          template.parkingKh ||
          template.parkingEn ||
          template.rsvpDeadlineKh ||
          template.rsvpDeadlineEn ||
          template.livestreamUrl) && (
          <section
            style={{ borderColor: theme.border }}
            className={`border-t ${sectionPad}`}
          >
            <div className="mx-auto max-w-2xl">
              <div className="text-center mb-6">
                <p
                  style={{ color: theme.accent }}
                  className="font-khmer text-xs font-semibold uppercase tracking-widest"
                >
                  {isKh ? "ព័ត៌មានបន្ថែមសម្រាប់ភ្ញៀវ" : "Guest Information"}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(template.dressCodeKh || template.dressCodeEn) && (
                  <div
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                    className="rounded-2xl border p-4 flex items-start gap-3"
                  >
                    <Shirt style={{ color: theme.accent }} className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold font-khmer">
                        {isKh ? "សម្លៀកបំពាក់" : "Dress Code"}
                      </p>
                      <p style={{ color: theme.muted }} className="text-xs mt-0.5 font-khmer">
                        {isKh ? template.dressCodeKh || template.dressCodeEn : template.dressCodeEn || template.dressCodeKh}
                      </p>
                    </div>
                  </div>
                )}
                {(template.parkingKh || template.parkingEn) && (
                  <div
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                    className="rounded-2xl border p-4 flex items-start gap-3"
                  >
                    <Car style={{ color: theme.accent }} className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold font-khmer">
                        {isKh ? "ចំណតរថយន្ត" : "Parking"}
                      </p>
                      <p style={{ color: theme.muted }} className="text-xs mt-0.5 font-khmer">
                        {isKh ? template.parkingKh || template.parkingEn : template.parkingEn || template.parkingKh}
                      </p>
                    </div>
                  </div>
                )}
                {(template.rsvpDeadlineKh || template.rsvpDeadlineEn) && (
                  <div
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                    className="rounded-2xl border p-4 flex items-start gap-3"
                  >
                    <Clock style={{ color: theme.accent }} className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold font-khmer">
                        {isKh ? "ថ្ងៃកំណត់បញ្ជាក់វត្តមាន" : "RSVP Deadline"}
                      </p>
                      <p style={{ color: theme.muted }} className="text-xs mt-0.5 font-khmer">
                        {isKh ? template.rsvpDeadlineKh || template.rsvpDeadlineEn : template.rsvpDeadlineEn || template.rsvpDeadlineKh}
                      </p>
                    </div>
                  </div>
                )}
                {template.livestreamUrl && (
                  <div
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
                    className="rounded-2xl border p-4 flex items-start gap-3"
                  >
                    <Video style={{ color: theme.accent }} className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold font-khmer">
                        {isKh ? "ទស្សនាផ្សាយផ្ទាល់" : "Livestream"}
                      </p>
                      <a
                        href={template.livestreamUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: theme.accent }}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold underline"
                      >
                        <span>{isKh ? "បើកមើលផ្សាយផ្ទាល់" : "Join Livestream"}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 5. INTERACTIVE RSVP FORM & WISHES WALL */}
        <section
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.border,
          }}
          className={`border-t ${sectionPad}`}
        >
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p
                style={{ color: theme.accent }}
                className="font-khmer text-xs font-semibold uppercase tracking-widest"
              >
                បញ្ជាក់ការចូលរួម និងជូនពរ • Digital RSVP
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium">
                Kindly Respond &amp; Leave a Wish
              </h2>
            </div>

            <div
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border,
              }}
              className="mt-8 rounded-3xl border p-6 sm:p-7"
            >
              {rsvpSubmitted ? (
                <div className="py-6 text-center">
                  <div
                    style={{
                      backgroundColor: theme.accentSoft,
                      color: theme.accent,
                    }}
                    className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                  >
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-semibold">
                    Thank You for Your Response!
                  </h3>
                  <p
                    style={{ color: theme.muted }}
                    className="font-khmer text-xs mt-1.5"
                  >
                    សូមអរគុណសម្រាប់ការបញ្ជាក់ការចូលរួម និងពាក្យជូនពរដ៏ល្អប្រសើរ
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    style={{
                      borderColor: theme.border,
                      color: theme.text,
                    }}
                    className="mt-5 rounded-full border px-5 py-2 text-xs font-semibold"
                  >
                    Submit Another Response
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} noValidate className="space-y-4">
                  {/* Honeypot field */}
                  <div aria-hidden="true" className="hidden">
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>
                  {rsvpError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-khmer text-red-900 leading-relaxed"
                    >
                      {rsvpError}
                    </div>
                  )}
                  {isDemo && (
                    <p
                      style={{ color: theme.muted }}
                      className="text-xs font-khmer text-center leading-relaxed"
                    >
                      ទម្រង់សាកល្បង / Demo RSVP — ការឆ្លើយតបនៅទីនេះមិនត្រូវបានរក្សាទុកទេ។
                    </p>
                  )}
                  {/* Guest Name — Khmer primary, English secondary */}
                  <div>
                    <label
                      htmlFor="rsvp-name"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      {isKh ? (
                        <span className="font-khmer">
                          ឈ្មោះភ្ញៀវ <span className="font-sans font-normal opacity-80">/ Guest Name</span> *
                        </span>
                      ) : (
                        "Guest Name *"
                      )}
                    </label>
                    <input
                      id="rsvp-name"
                      type="text"
                      value={guestName}
                      onChange={(e) => {
                        setGuestName(e.target.value);
                        if (rsvpFieldErrors.name) {
                          setRsvpFieldErrors((prev) => ({
                            ...prev,
                            name: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(rsvpFieldErrors.name)}
                      placeholder={isKh ? "ឧទាហរណ៍៖ លោក ដារ៉ា និងភរិយា" : "e.g. Mr. & Mrs. Dara"}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        borderColor: rsvpFieldErrors.name
                          ? "#DC2626"
                          : theme.border,
                        color: theme.text,
                      }}
                      className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none ${isKh ? "font-khmer" : ""}`}
                    />
                    {rsvpFieldErrors.name && (
                      <p className="mt-1 text-xs font-khmer text-red-600">
                        {rsvpFieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Optional Phone / Telegram */}
                  <div>
                    <label
                      htmlFor="rsvp-phone"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      {isKh ? (
                        <span className="font-khmer">
                          ទូរស័ព្ទ / Telegram{" "}
                          <span className="font-sans font-normal opacity-80">
                            (មិនបង្ខំ / Optional)
                          </span>
                        </span>
                      ) : (
                        "Phone / Telegram (Optional)"
                      )}
                    </label>
                    <input
                      id="rsvp-phone"
                      type="tel"
                      maxLength={24}
                      value={rsvpPhone}
                      onChange={(e) => {
                        setRsvpPhone(e.target.value);
                        if (rsvpFieldErrors.phone) {
                          setRsvpFieldErrors((prev) => ({
                            ...prev,
                            phone: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(rsvpFieldErrors.phone)}
                      placeholder={
                        isKh ? "ឧ. 012 345 678 ឬ @username" : "e.g. 012 345 678 or @username"
                      }
                      style={{
                        backgroundColor: theme.surfaceBg,
                        borderColor: rsvpFieldErrors.phone
                          ? "#DC2626"
                          : theme.border,
                        color: theme.text,
                      }}
                      className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none ${isKh ? "font-khmer" : ""}`}
                    />
                    {rsvpFieldErrors.phone && (
                      <p className="mt-1 text-xs font-khmer text-red-600">
                        {rsvpFieldErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Attendance Status — NO pre-selection */}
                  <div>
                    <span className="block text-xs font-semibold mb-1.5">
                      {isKh ? (
                        <span className="font-khmer">
                          ស្ថានភាពចូលរួម <span className="font-sans font-normal opacity-80">/ Attendance</span> *
                        </span>
                      ) : (
                        "Attendance Status *"
                      )}
                    </span>
                    <div
                      role="group"
                      aria-label={isKh ? "ស្ថានភាពចូលរួម" : "Attendance status"}
                      className="grid grid-cols-2 gap-2.5"
                    >
                      {(
                        [
                          {
                            id: "attending",
                            khLine1: "ចូលរួមដោយរីករាយ",
                            khLine2: null,
                            en: "Joyfully Attending",
                          },
                          {
                            id: "declined",
                            khLine1: "សុំទោស",
                            khLine2: "មិនអាចចូលរួម",
                            en: "Regretfully Unable",
                          },
                        ] as const
                      ).map((opt) => {
                        const active = attendance === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setAttendance(opt.id);
                              setRsvpFieldErrors((prev) => ({
                                ...prev,
                                attendance: undefined,
                                guestCount:
                                  opt.id === "declined"
                                    ? undefined
                                    : prev.guestCount,
                              }));
                            }}
                            style={{
                              backgroundColor: active
                                ? theme.buttonBg
                                : theme.surfaceBg,
                              color: active ? theme.buttonText : theme.text,
                              borderColor: active
                                ? theme.accent
                                : rsvpFieldErrors.attendance
                                ? "#DC2626"
                                : theme.border,
                            }}
                            className={`min-h-[46px] rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap flex flex-col items-center justify-center ${
                              isKh ? "font-khmer leading-snug" : ""
                            }`}
                          >
                            {isKh ? (
                              <>
                                <span>{opt.khLine1}</span>
                                {opt.khLine2 && <span>{opt.khLine2}</span>}
                              </>
                            ) : (
                              opt.en
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {rsvpFieldErrors.attendance && (
                      <p className="mt-1 text-xs font-khmer text-red-600">
                        {rsvpFieldErrors.attendance}
                      </p>
                    )}
                  </div>

                  {/* Guest Count — NO pre-selection */}
                  {attendance === "attending" && (
                    <div>
                      <span className="block text-xs font-semibold mb-1.5">
                        {isKh ? (
                          <span className="font-khmer">
                            ចំនួនភ្ញៀវ <span className="font-sans font-normal opacity-80">/ Guests</span> *
                          </span>
                        ) : (
                          "Number of Guests *"
                        )}
                      </span>
                      <div
                        role="group"
                        aria-label={isKh ? "ចំនួនភ្ញៀវ" : "Number of guests"}
                        className="grid grid-cols-5 gap-2"
                      >
                        {[1, 2, 3, 4, 5].map((num) => {
                          const active = guestCount === num;
                          return (
                            <button
                              key={num}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setGuestCount(num);
                                setRsvpFieldErrors((prev) => ({
                                  ...prev,
                                  guestCount: undefined,
                                }));
                              }}
                              style={{
                                backgroundColor: active
                                  ? theme.buttonBg
                                  : theme.surfaceBg,
                                color: active ? theme.buttonText : theme.text,
                                borderColor: active
                                  ? theme.accent
                                  : rsvpFieldErrors.guestCount
                                  ? "#DC2626"
                                  : theme.border,
                              }}
                              className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold tabular-nums"
                            >
                              <Users className="h-3 w-3 opacity-75" />
                              <span>{num}</span>
                            </button>
                          );
                        })}
                      </div>
                      {rsvpFieldErrors.guestCount && (
                        <p className="mt-1 text-xs font-khmer text-red-600">
                          {rsvpFieldErrors.guestCount}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Wedding Wishes — Khmer primary */}
                  <div>
                    <label
                      htmlFor="rsvp-wishes"
                      className="block text-xs font-semibold mb-1.5"
                    >
                      {isKh ? (
                        <span className="font-khmer">
                          ពាក្យជូនពរ <span className="font-sans font-normal opacity-75">/ Wishes</span>
                        </span>
                      ) : (
                        "Wedding Wishes"
                      )}
                    </label>
                    <textarea
                      id="rsvp-wishes"
                      rows={3}
                      value={wishesText}
                      onChange={(e) => setWishesText(e.target.value)}
                      placeholder={isKh ? "សរសេរពាក្យជូនពរដ៏ល្អប្រសើរជូនគូស្វាមីភរិយាថ្មី…" : "Write a heartfelt blessing for the couple..."}
                      style={{
                        backgroundColor: theme.surfaceBg,
                        borderColor: theme.border,
                        color: theme.text,
                      }}
                      className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none resize-none ${isKh ? "font-khmer" : ""}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    style={{
                      backgroundColor: theme.buttonBg,
                      color: theme.buttonText,
                    }}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold shadow-sm transition-transform hover:scale-[1.01] disabled:opacity-60 ${isKh ? "font-khmer" : ""}`}
                  >
                    <Heart className="h-4 w-4 shrink-0" />
                    <span>
                      {rsvpSubmitting
                        ? isKh
                          ? "កំពុងរក្សាទុក…"
                          : "Saving RSVP..."
                        : isDemo
                        ? isKh
                          ? "សាកល្បងផ្ញើ RSVP (គំរូ)"
                          : "Test RSVP (Demo Only)"
                        : isKh
                        ? "បញ្ជាក់ការចូលរួម និងជូនពរ"
                        : "Send RSVP & Wish"}
                    </span>
                  </button>
                </form>
              )}
            </div>

            {/* Demo Wishes Wall (only shown in preview mode so real guest lists remain private!) */}
            {isDemo && wishesList.length > 0 && (
              <div className="mt-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <MessageSquareHeart
                    style={{ color: theme.accent }}
                    className="h-4 w-4"
                  />
                  <span>Sample Guest Wishes — Demo ({wishesList.length})</span>
                </div>
                {wishesList.map((wish) => (
                  <div
                    key={wish.id}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    }}
                    className="rounded-2xl border p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">{wish.name}</p>
                      <span
                        style={{
                          backgroundColor: theme.accentSoft,
                          color: theme.accent,
                        }}
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      >
                        {wish.status === "attending"
                          ? `Attending • ${wish.guests}`
                          : "Sending Wishes"}
                      </span>
                    </div>
                    <p
                      style={{ color: theme.muted }}
                      className="mt-2 font-khmer text-xs leading-relaxed"
                    >
                      {wish.message}
                    </p>
                    <p
                      style={{ color: theme.muted }}
                      className="mt-1.5 text-[11px]"
                    >
                      {wish.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 6. KHQR WEDDING GIFT / ANGPAO SECTION (Premium & VIP only) */}
        {tierPolicy.includesKhqr && (isDemo || khqrUsdUrl || khqrKhrUrl) && (
          <section
            style={{ borderColor: theme.border }}
            className={`border-t text-center ${sectionPad}`}
          >
            <div
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.border,
              }}
              className="mx-auto max-w-lg rounded-3xl border p-7 sm:p-9"
            >
              <div
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accent,
                }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"
              >
                <QrCode className="h-6 w-6" />
              </div>
              <p
                style={{ color: theme.accent }}
                className="mt-4 font-khmer text-xs font-semibold"
              >
                {isKh
                  ? "ចំណងដៃសិរីមង្គលតាម KHQR"
                  : "KHQR Blessing Gift"}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-medium">
                {isKh ? "ពាក្យជូនពរ និងចំណងដៃ" : "Wedding Gift & Blessings"}
              </h2>
              <p
                style={{ color: theme.muted }}
                className={`mt-2.5 text-xs sm:text-sm leading-relaxed ${
                  isKh ? "font-khmer" : ""
                }`}
              >
                {isKh
                  ? "វត្តមានរបស់លោកអ្នកគឺជាកិត្តិយសដ៏ខ្ពង់ខ្ពស់បំផុត។ សម្រាប់ភ្ញៀវដែលមានបំណងផ្ញើចំណងដៃសិរីមង្គល អាចបើកកាត KHQR ខាងក្រោមបាន។"
                  : "Your presence is our greatest gift. For loved ones who wish to send a blessing gift, you may view our KHQR card below."}
              </p>
              <button
                type="button"
                onClick={() => setKhqrOpen(true)}
                style={{
                  backgroundColor: theme.buttonBg,
                  color: theme.buttonText,
                }}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs sm:text-sm font-semibold shadow-md transition-transform hover:scale-[1.02]"
              >
                <QrCode className="h-4 w-4" />
                <span>
                  {isDemo
                    ? "Preview KHQR Card (Demo)"
                    : "Open KHQR Gift Card"}
                </span>
              </button>
            </div>
          </section>
        )}

        {/* 7. FORMAL THANK-YOU SECTION */}
        <footer
          style={{ borderColor: theme.border }}
          className="border-t px-6 py-12 text-center"
        >
          <Sparkles
            style={{ color: theme.accent }}
            className="mx-auto h-4 w-4 opacity-80"
          />
          <p
            style={{ color: theme.accent }}
            className="mt-3 font-khmer-display text-sm tracking-wide"
          >
            {isKh ? "សេចក្តីថ្លែងអំណរគុណ" : "With Heartfelt Gratitude"}
          </p>
          <p
            style={{ color: theme.muted }}
            className="mt-2 max-w-md mx-auto text-xs sm:text-sm leading-relaxed font-khmer"
          >
            {isKh
              ? template.thankYouKh ||
                template.thankYouEn ||
                "យើងខ្ញុំសូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមាន និងពាក្យជូនពរដ៏ប្រសើររបស់ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី និងមិត្តភក្តិទាំងអស់។"
              : template.thankYouEn ||
                template.thankYouKh ||
                "Thank you sincerely for honoring our celebration with your presence, love, and heartfelt blessings."}
          </p>
          <p className="mt-4 font-serif text-base italic">
            {couple.groomEn} &amp; {couple.brideEn}
          </p>
          <p
            style={{ color: theme.accent }}
            className="mt-1 font-khmer text-xs"
          >
            {couple.groomKh} &amp; {couple.brideKh}
          </p>
          <p
            style={{ color: theme.muted }}
            className="mt-3 font-khmer text-xs tracking-wide"
          >
            {BRAND.footerCreditKh}
          </p>
        </footer>
      </div>
      </div>

      {/* NON-OVERLAPPING DOCKED BACKGROUND MUSIC CONTROL BAR (Premium & VIP only, after cover opened) */}
      {tierPolicy.includesMusic && coverOpen && (
        <MusicPlayerToggle
          trackName={template.musicTrack}
          isPlaying={musicPlaying}
          onToggle={onToggleMusic}
          accentColor={theme.accent}
          isDark={theme.isDark}
          audioUrl={musicUrl}
          isKh={isKh}
          surfaceBg={theme.surfaceBg}
          borderColor={theme.border}
        />
      )}

      {/* KHQR WEDDING GIFT MODAL — strictly constrained inside phone frame when isDemo or containModals */}
      <KhqrGiftModal
        open={khqrOpen}
        onClose={() => setKhqrOpen(false)}
        couple={couple}
        khqrUsdUrl={khqrUsdUrl}
        khqrKhrUrl={khqrKhrUrl}
        isDemo={isDemo}
        contained={containModals ?? isDemo}
        isKh={isKh}
      />
    </div>
  );
}
