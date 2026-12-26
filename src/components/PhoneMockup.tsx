"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Music,
  VolumeX,
  Heart,
  QrCode,
  Calendar,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import { buildGoogleMapsDirectUrl, formatWeddingDateEn } from "@/lib/date/format";
import type { SiteLang } from "@/lib/i18n/translations";

type PhoneTab = "cover" | "details" | "rsvp" | "khqr";
const TAB_ORDER: PhoneTab[] = ["cover", "details", "rsvp", "khqr"];

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const DEMO_ISO_DATE = "2027-02-14";
const TARGET_DATE = new Date(`${DEMO_ISO_DATE}T08:00:00+07:00`).getTime();
const DEMO_VENUE_QUERY = "Sofitel Phnom Penh Phokeethra";
const DEMO_MELODY_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63];

function computeCountdown(): CountdownState {
  const diff = Math.max(0, TARGET_DATE - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

interface PhoneMockupProps {
  lang?: SiteLang;
}

export function PhoneMockup({ lang = "kh" }: PhoneMockupProps) {
  const isKh = lang === "kh";
  const [activeTab, setActiveTab] = useState<PhoneTab>("cover");
  const [musicOn, setMusicOn] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [guestCount, setGuestCount] = useState(2);
  const [giftPreset, setGiftPreset] = useState("$50");
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  // Null until client hydrates — eliminates 00/00/00/00 countdown flash cleanly without hydration warnings
  const [countdown, setCountdown] = useState<CountdownState | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noteStepRef = useRef(0);

  useEffect(() => {
    const update = () => setCountdown(computeCountdown());
    const frame = window.requestAnimationFrame(update);
    const timer = setInterval(update, 1000);
    return () => {
      window.cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  // Auto-cycle Cover -> Venue -> RSVP -> KHQR every 4s (paused on hover/touch/focus/manual tap/reduced-motion)
  useEffect(() => {
    if (isPaused || userInteracted) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const cycleTimer = window.setInterval(() => {
      setActiveTab((prev) => {
        const idx = TAB_ORDER.indexOf(prev);
        return TAB_ORDER[(idx + 1) % TAB_ORDER.length];
      });
      setCycleKey((k) => k + 1);
    }, 4000);

    return () => window.clearInterval(cycleTimer);
  }, [isPaused, userInteracted]);

  const handleManualTab = (tab: PhoneTab) => {
    setUserInteracted(true);
    setActiveTab(tab);
  };

  useEffect(() => {
    const stopAudio = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state === "running") {
        audioCtxRef.current.suspend().catch(() => {});
      }
    };

    if (!musicOn) {
      stopAudio();
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const playChime = () => {
        if (!ctx || ctx.state !== "running") return;
        const now = ctx.currentTime;
        const freq =
          DEMO_MELODY_NOTES[noteStepRef.current % DEMO_MELODY_NOTES.length];
        noteStepRef.current += 1;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.05);
      };

      playChime();
      timerRef.current = setInterval(playChime, 1100);
    } catch {
      // Ignore Web Audio blocks cleanly
    }

    return stopAudio;
  }, [musicOn]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleCopyDemoRemark = () => {
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 1600);
  };

  return (
    <div className="relative mx-auto flex flex-col items-center justify-center py-2 sm:py-3 select-none touch-manipulation">
      {/* Ambient Champagne Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-radial from-gold/25 via-blush/20 to-transparent blur-3xl"
      />

      {/* Main Floating Smartphone — emerald-tinted frame matching brand */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className="relative z-10 w-[288px] sm:w-[316px] rounded-[44px] bg-emerald-dark p-[10px] shadow-[0_28px_64px_rgba(15,46,39,0.32)] ring-1 ring-gold/45"
      >
        <div className="pointer-events-none absolute inset-0 rounded-[44px] border border-gold/30" />

        {/* Screen Container — sized cleanly so badges + caption remain above fold at 959px */}
        <div className="relative h-[532px] sm:h-[556px] w-full overflow-hidden rounded-[34px] bg-[#FAF6EE] flex flex-col">
          {/* Dynamic Island + Top Bar */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 pb-1.5 bg-[#FAF6EE]/95 backdrop-blur-sm">
            <span className="text-[11px] font-semibold text-bronze uppercase tracking-wider">
              Demo
            </span>
            <div className="h-4.5 w-22 rounded-full bg-emerald-dark" />
            <button
              type="button"
              onClick={() => setMusicOn((prev) => !prev)}
              aria-label={musicOn ? "Pause demo music" : "Play demo music"}
              aria-pressed={musicOn}
              title={musicOn ? "Pause demo music" : "Play demo music"}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 text-bronze hover:bg-gold/30 transition-colors"
            >
              {musicOn ? (
                <Music className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Interactive Screen Content */}
          <div className="relative flex-1 overflow-y-auto no-scrollbar px-3.5 pb-2.5 select-none">
            <AnimatePresence mode="wait">
              {activeTab === "cover" && (
                <motion.div
                  key="cover"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="h-full flex flex-col justify-between rounded-[24px] border border-gold/40 bg-gradient-to-b from-[#153F35] via-[#1B4A3E] to-[#0F2E27] p-4 text-center text-[#FAF5EB] relative overflow-hidden"
                >
                  <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-gold/35" />

                  <div className="relative z-10 pt-2">
                    <p className="font-khmer-display text-xs tracking-wide text-gold-light">
                      សិរីមង្គលអាពាហ៍ពិពាហ៍
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.22em] text-ivory/75">
                      The Wedding Of
                    </p>
                  </div>

                  {/* Monogram Crest */}
                  <div className="relative z-10 my-2 flex flex-col items-center">
                    <div className="flex h-15 w-15 items-center justify-center rounded-full border border-gold/60 bg-gold/12 shadow-inner">
                      <span className="font-serif text-lg italic text-gold-light">
                        V &amp; S
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-medium tracking-wide text-ivory">
                      Virak &amp; Sokha
                    </h3>
                    <p className="font-khmer text-xs text-gold-light mt-1">
                      វិរៈ &amp; សុខា
                    </p>
                    <div className="my-2.5 h-px w-20 gold-divider" />
                    <p className="text-xs text-ivory/90">
                      {formatWeddingDateEn(DEMO_ISO_DATE)}
                    </p>
                    <p className="text-[11px] text-ivory/70 mt-0.5">
                      Sofitel Phnom Penh Phokeethra
                    </p>
                  </div>

                  {/* Live Countdown — skeleton until hydrated (no 00 flash), Khmer units under EN */}
                  <div className="relative z-10">
                    <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-emerald-dark/55 border border-gold/35 p-2">
                      {[
                        { en: "DAYS", kh: "ថ្ងៃ", val: countdown?.days },
                        { en: "HRS", kh: "ម៉ោង", val: countdown?.hours },
                        { en: "MIN", kh: "នាទី", val: countdown?.minutes },
                        { en: "SEC", kh: "វិនាទី", val: countdown?.seconds },
                      ].map((unit) => (
                        <div key={unit.en} className="text-center">
                          {unit.val === undefined ? (
                            <div
                              aria-hidden="true"
                              className="mx-auto my-0.5 h-4 w-7 rounded bg-gold/25 animate-pulse"
                            />
                          ) : (
                            <div className="font-serif text-sm font-semibold text-gold-light tabular-nums">
                              {String(unit.val).padStart(2, "0")}
                            </div>
                          )}
                          <div className="text-[10px] uppercase tracking-wider text-ivory/85 font-semibold leading-tight">
                            {unit.en}
                          </div>
                          <div className="font-khmer text-[10px] text-gold-light/95 leading-tight mt-0.5">
                            {unit.kh}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleManualTab("details")}
                      className="mt-3 w-full min-h-[42px] rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-2 text-xs font-semibold text-charcoal shadow-md transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    >
                      Open Invitation • បើកធៀបការ
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === "details" && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-2.5 pt-1"
                >
                  <div className="rounded-2xl bg-ivory border border-gold/25 p-3.5 text-center shadow-xs">
                    <p className="font-khmer-display text-xs text-bronze">
                      កម្មវិធីសិរីមង្គល
                    </p>
                    <h4 className="font-serif text-base font-semibold text-charcoal mt-0.5">
                      Wedding Schedule
                    </h4>
                    <div className="mt-2.5 space-y-2 text-left">
                      <div className="flex items-start gap-2.5 rounded-xl bg-cream p-2.5">
                        <Calendar className="h-4 w-4 text-emerald shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-charcoal">
                            07:00 AM — Khmer Ceremony
                          </p>
                          <p className="font-khmer text-[11px] text-muted">
                            ពិធីហែជំនូន និងកាត់សក់បង្កក់សិរី
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-cream p-2.5">
                        <Sparkles className="h-4 w-4 text-bronze shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-charcoal">
                            05:30 PM — Grand Reception
                          </p>
                          <p className="font-khmer text-[11px] text-muted">
                            ពិសាភោជនាហារ នៅសណ្ឋាគារសូហ្វីតែល
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Map Card with real illustrated static map */}
                  <div className="rounded-2xl bg-ivory border border-gold/25 p-3.5 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-charcoal">
                          Sofitel Phnom Penh
                        </p>
                        <p className="text-[11px] text-muted">
                          26 Old August Site, Sothearos Blvd
                        </p>
                      </div>
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                        <MapPin className="h-4 w-4" />
                      </div>
                    </div>
                    <a
                      href={buildGoogleMapsDirectUrl(DEMO_VENUE_QUERY)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 block h-36 rounded-xl border border-gold/30 relative overflow-hidden group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/demo/phnom-penh-map.jpg"
                        alt="Illustrated map of Sofitel Phnom Penh riverside venue"
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2E27]/65 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-1.5 text-[11px] font-semibold text-ivory shadow-md group-hover:bg-emerald-soft transition-colors">
                        <MapPin className="h-3 w-3 text-gold-light" />
                        <span>Open Google Maps</span>
                        <ExternalLink className="h-2.5 w-2.5 text-gold-light" />
                      </span>
                    </a>
                  </div>
                </motion.div>
              )}

              {activeTab === "rsvp" && (
                <motion.div
                  key="rsvp"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-2xl bg-ivory border border-gold/25 p-4 shadow-xs mt-1 space-y-3"
                >
                  <div className="text-center">
                    <p className="font-khmer text-xs font-medium text-bronze">
                      បញ្ជាក់ការចូលរួម
                    </p>
                    <h4 className="font-serif text-lg font-semibold text-charcoal mt-0.5">
                      Digital RSVP
                    </h4>
                  </div>

                  {rsvpSent ? (
                    <div className="py-8 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                        <Heart className="h-6 w-6 fill-emerald/25" />
                      </div>
                      <p className="mt-3 font-serif text-base font-semibold text-charcoal">
                        Thank You!
                      </p>
                      <p className="font-khmer text-xs text-muted mt-1 leading-relaxed">
                        សូមអរគុណសម្រាប់ការបញ្ជាក់ការចូលរួម ({guestCount} នាក់)
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpSent(false)}
                        className="mt-4 text-xs font-semibold text-bronze underline underline-offset-4"
                      >
                        Edit response
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-medium uppercase tracking-wider text-muted">
                          Guest Name
                        </label>
                        <div className="mt-1 rounded-xl border border-gold/25 bg-cream px-3 py-2.5 text-xs font-medium text-charcoal">
                          Mr. &amp; Mrs. Ratanak
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-medium uppercase tracking-wider text-muted">
                          Number of Guests
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                          {[1, 2, 3, 4].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setGuestCount(num)}
                              className={`flex-1 min-h-[40px] rounded-xl text-xs font-semibold transition-all ${
                                guestCount === num
                                  ? "bg-emerald text-gold-light shadow-xs"
                                  : "bg-cream text-charcoal/80 border border-gold/25"
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gold/20 bg-cream/70 p-2.5">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted">
                          Warm Wishes (Demo)
                        </p>
                        <p className="font-khmer text-[11px] text-charcoal/85 mt-1 leading-relaxed">
                          “សូមជូនពរគូស្វាមីភរិយាថ្មី ជួបតែសេចក្តីសុខ និងសុភមង្គល!”
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRsvpSent(true)}
                        className="w-full min-h-[44px] rounded-full bg-emerald py-2.5 text-xs font-semibold text-ivory hover:bg-emerald-soft transition-colors"
                      >
                        Confirm Attendance
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "khqr" && (
                <motion.div
                  key="khqr"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-2xl bg-ivory border border-gold/30 p-3.5 text-center shadow-xs mt-1 space-y-2.5"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C]/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#991B1B]">
                      KHQR • BAKONG
                    </div>
                    <h4 className="font-khmer text-sm font-semibold text-charcoal mt-1.5">
                      ចំណងដៃតាម KHQR
                    </h4>
                    <p className="text-[11px] text-muted">
                      Send blessings directly to Virak &amp; Sokha
                    </p>
                  </div>

                  {/* Demo-only QR Preview — Clearly labelled non-scannable */}
                  <div className="mx-auto w-28 h-28 rounded-2xl border-2 border-dashed border-[#C8102E]/45 bg-white p-2.5 relative flex items-center justify-center shadow-inner">
                    <div className="grid grid-cols-5 gap-1 w-full h-full opacity-25">
                      {[
                        1, 1, 1, 0, 1,
                        1, 0, 1, 1, 0,
                        1, 1, 0, 1, 1,
                        0, 1, 1, 0, 1,
                        1, 0, 1, 1, 1,
                      ].map((filled, idx) => (
                        <div
                          key={idx}
                          className={`rounded-[2px] ${
                            filled ? "bg-emerald-dark" : "bg-cream-dark"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="absolute rounded-md bg-[#C8102E] px-2 py-1 text-[10px] font-khmer font-bold text-white shadow-sm leading-tight text-center">
                      គំរូ / DEMO
                      <br />
                      ស្កេនមិនបាន
                    </span>
                  </div>

                  {/* Demo Gift Amount Presets — fills space with realistic UX */}
                  <div className="space-y-1.5 text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted text-center">
                      Sample Blessing Amount (Demo)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {["$20", "$50", "$100"].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setGiftPreset(amt)}
                          className={`rounded-xl py-1.5 text-xs font-semibold transition-colors ${
                            giftPreset === amt
                              ? "bg-emerald text-gold-light"
                              : "bg-cream border border-gold/25 text-charcoal/85"
                          }`}
                        >
                          {amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Demo Transfer Remark & Account Row */}
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-gold/25 bg-cream px-2.5 py-2 text-left">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Remark • Demo Only
                      </p>
                      <p className="text-[11px] font-semibold text-charcoal truncate tabular-nums">
                        {giftPreset} • Blessing for V &amp; S
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyDemoRemark}
                      aria-label="Copy demo remark"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald text-gold-light"
                    >
                      {copiedDemo ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col items-center justify-center gap-1 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-0.5 border border-gold/30 text-[10px] font-semibold text-emerald">
                      <QrCode className="h-3 w-3 text-bronze" />
                      <span>Bakong KHQR</span>
                    </span>
                    <span className="font-khmer text-[10px] text-muted">
                      ទទួលទូទាត់តាម KHQR (Premium+)
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Navigation Tabs — >= 44px tap targets on mobile */}
          <div className="border-t border-gold/25 bg-ivory/95 px-2 py-1.5">
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "cover", label: isKh ? "ក្រប" : "Cover" },
                  { id: "details", label: isKh ? "ទីតាំង" : "Venue" },
                  { id: "rsvp", label: "RSVP" },
                  { id: "khqr", label: "KHQR", premiumPlus: true },
                ] as { id: PhoneTab; label: string; premiumPlus?: boolean }[]
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleManualTab(tab.id)}
                    title={tab.premiumPlus ? "Premium+" : undefined}
                    aria-label={tab.premiumPlus ? `${tab.label} (Premium+)` : tab.label}
                    className={`relative min-h-[44px] overflow-hidden rounded-xl text-xs font-semibold transition-all ${
                      isKh && tab.id !== "rsvp" && tab.id !== "khqr"
                        ? "font-khmer"
                        : ""
                    } ${
                      active
                        ? "bg-emerald text-gold-light shadow-xs"
                        : "text-muted hover:text-emerald hover:bg-cream"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.premiumPlus && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-gold ring-1 ring-ivory/80"
                      />
                    )}
                    {active && !isPaused && !userInteracted && (
                      <span
                        key={`${tab.id}-${cycleKey}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-1.5 bottom-1 h-0.5 rounded-full bg-gold-light/85 animate-tab-progress"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Non-overlapping feature badges cleanly below phone — emerald brand discipline & >=12px text */}
      <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-center gap-2 max-w-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-ivory px-3 py-1 text-xs font-medium text-emerald shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-bronze" />
          <span className={isKh ? "font-khmer" : ""}>
            {isKh ? "ទម្រង់សាកល្បង" : "Interactive Demo"}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald border border-gold/40 px-3 py-1 text-xs font-medium text-ivory shadow-xs">
          <QrCode className="h-3.5 w-3.5 text-gold-light" />
          <span>KHQR (Premium+)</span>
        </span>
      </div>
    </div>
  );
}
