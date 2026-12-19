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
} from "lucide-react";
import { buildGoogleMapsDirectUrl, formatWeddingDateEn } from "@/lib/date/format";

type PhoneTab = "cover" | "details" | "rsvp" | "khqr";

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

export function PhoneMockup() {
  const [activeTab, setActiveTab] = useState<PhoneTab>("cover");
  // Starts silent so label honestly says "Play demo music" until tapped
  const [musicOn, setMusicOn] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);
  const [guestCount, setGuestCount] = useState(2);
  const [countdown, setCountdown] = useState<CountdownState>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noteStepRef = useRef(0);

  useEffect(() => {
    const update = () => setCountdown(computeCountdown());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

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

  return (
    <div className="relative mx-auto flex flex-col items-center justify-center py-4 sm:py-6">
      {/* Ambient Champagne Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-radial from-gold/25 via-blush/25 to-transparent blur-3xl"
      />

      {/* Main Floating Smartphone */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 w-[296px] sm:w-[320px] rounded-[46px] bg-charcoal p-[11px] shadow-[0_32px_70px_rgba(28,27,26,0.28)] ring-1 ring-gold/40"
      >
        {/* Outer Metallic Champagne Highlight */}
        <div className="pointer-events-none absolute inset-0 rounded-[46px] border border-gold/30" />

        {/* Screen Container */}
        <div className="relative h-[590px] sm:h-[612px] w-full overflow-hidden rounded-[36px] bg-[#FAF6EE] flex flex-col">
          {/* Dynamic Island + Top Bar */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-3 pb-2 bg-[#FAF6EE]/90 backdrop-blur-sm">
            <span className="text-[10px] font-semibold text-gold-dark uppercase tracking-wider">
              Demo
            </span>
            <div className="h-5 w-24 rounded-full bg-charcoal" />
            <button
              type="button"
              onClick={() => setMusicOn((prev) => !prev)}
              aria-label={musicOn ? "Pause demo music" : "Play demo music"}
              aria-pressed={musicOn}
              title={musicOn ? "Pause demo music" : "Play demo music"}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 text-gold-dark hover:bg-gold/25 transition-colors"
            >
              {musicOn ? (
                <Music className="h-3 w-3 animate-pulse" />
              ) : (
                <VolumeX className="h-3 w-3" />
              )}
            </button>
          </div>

          {/* Interactive Screen Content */}
          <div className="relative flex-1 overflow-y-auto px-4 pb-3">
            <AnimatePresence mode="wait">
              {activeTab === "cover" && (
                <motion.div
                  key="cover"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="h-full flex flex-col justify-between rounded-[26px] border border-gold/35 bg-gradient-to-b from-[#231B15] via-[#2C221A] to-[#1C1612] p-5 text-center text-[#FAF5EB] relative overflow-hidden"
                >
                  {/* Subtle Gold Corner Frame */}
                  <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-gold/30" />

                  <div className="relative z-10 pt-2">
                    <p className="font-khmer-display text-[11px] tracking-wide text-gold-light">
                      សិរីមង្គលអាពាហ៍ពិពាហ៍
                    </p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.26em] text-gold-light/70">
                      The Wedding Of
                    </p>
                  </div>

                  {/* Monogram Crest */}
                  <div className="relative z-10 my-3 flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10 shadow-inner">
                      <span className="font-serif text-xl italic text-gold-light">
                        S &amp; V
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl font-medium tracking-wide text-ivory">
                      Sokha &amp; Virak
                    </h3>
                    <p className="font-khmer text-xs text-gold-light/90 mt-1">
                      សុខា &amp; វិរៈ
                    </p>
                    <div className="my-3 h-px w-20 gold-divider" />
                    <p className="text-[11px] text-ivory/80">
                      {formatWeddingDateEn(DEMO_ISO_DATE)}
                    </p>
                    <p className="text-[10px] text-ivory/60 mt-0.5">
                      Sofitel Phnom Penh Phokeethra
                    </p>
                  </div>

                  {/* Live Countdown */}
                  <div className="relative z-10">
                    <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-white/5 border border-gold/25 p-2.5">
                      {[
                        { label: "Days", val: countdown.days },
                        { label: "Hrs", val: countdown.hours },
                        { label: "Min", val: countdown.minutes },
                        { label: "Sec", val: countdown.seconds },
                      ].map((unit) => (
                        <div key={unit.label} className="text-center">
                          <div className="font-serif text-sm font-semibold text-gold-light tabular-nums">
                            {String(unit.val).padStart(2, "0")}
                          </div>
                          <div className="text-[8px] uppercase tracking-wider text-ivory/60">
                            {unit.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab("details")}
                      className="mt-3.5 w-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-2.5 text-xs font-semibold text-charcoal shadow-md transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    >
                      Open Invitation • បើកធៀបការ
                    </button>
                  </div>
                </motion.div>
              )}

              {activeTab === "details" && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-3 pt-1"
                >
                  <div className="rounded-2xl bg-ivory border border-gold/25 p-4 text-center shadow-xs">
                    <p className="font-khmer-display text-xs text-gold-dark">
                      កម្មវិធីសិរីមង្គល
                    </p>
                    <h4 className="font-serif text-base font-semibold text-charcoal mt-1">
                      Wedding Schedule
                    </h4>
                    <div className="mt-3 space-y-2.5 text-left">
                      <div className="flex items-start gap-2.5 rounded-xl bg-cream p-2.5">
                        <Calendar className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-charcoal">
                            07:00 AM — Khmer Ceremony
                          </p>
                          <p className="font-khmer text-[10px] text-muted">
                            ពិធីហែជំនូន និងកាត់សក់បង្កក់សិរី
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-cream p-2.5">
                        <Sparkles className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-charcoal">
                            05:30 PM — Grand Reception
                          </p>
                          <p className="font-khmer text-[10px] text-muted">
                            ពិសាភោជនាហារពេលល្ងាច នៅសណ្ឋាគារសូហ្វីតែល
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Map Card */}
                  <div className="rounded-2xl bg-ivory border border-gold/25 p-4 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-charcoal">
                          Sofitel Phnom Penh
                        </p>
                        <p className="text-[10px] text-muted">
                          26 Old August Site, Sothearos Blvd
                        </p>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                        <MapPin className="h-4 w-4" />
                      </div>
                    </div>
                    <a
                      href={buildGoogleMapsDirectUrl(DEMO_VENUE_QUERY)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 h-24 rounded-xl bg-gradient-to-br from-cream-dark via-cream to-blush/50 border border-gold/25 relative overflow-hidden flex items-center justify-center group"
                    >
                      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#c6a15b_1px,transparent_1px)] [background-size:12px_12px]" />
                      <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-charcoal px-3 py-1.5 text-[10px] font-medium text-ivory shadow-sm group-hover:bg-charcoal-soft transition-colors">
                        <MapPin className="h-3 w-3 text-gold" />
                        <span>Open in Google Maps</span>
                        <ExternalLink className="h-2.5 w-2.5 text-gold-light" />
                      </span>
                    </a>
                  </div>
                </motion.div>
              )}

              {activeTab === "rsvp" && (
                <motion.div
                  key="rsvp"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl bg-ivory border border-gold/25 p-4 shadow-xs mt-1"
                >
                  <p className="font-khmer text-[11px] font-medium text-gold-dark text-center">
                    បញ្ជាក់ការចូលរួម
                  </p>
                  <h4 className="font-serif text-lg font-semibold text-charcoal text-center mt-0.5">
                    Digital RSVP
                  </h4>

                  {rsvpSent ? (
                    <div className="mt-5 py-6 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                        <Heart className="h-6 w-6 fill-gold/40" />
                      </div>
                      <p className="mt-3 font-serif text-base font-semibold text-charcoal">
                        Thank You!
                      </p>
                      <p className="font-khmer text-xs text-muted mt-1">
                        សូមអរគុណសម្រាប់ការបញ្ជាក់ការចូលរួម ({guestCount} នាក់)
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpSent(false)}
                        className="mt-4 text-[11px] font-medium text-gold-dark underline underline-offset-4"
                      >
                        Edit response
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <div>
                        <label className="text-[10px] font-medium uppercase tracking-wider text-muted">
                          Guest Name
                        </label>
                        <div className="mt-1 rounded-xl border border-gold/25 bg-cream px-3 py-2 text-xs text-charcoal">
                          Mr. &amp; Mrs. Ratanak
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-medium uppercase tracking-wider text-muted">
                          Number of Guests
                        </label>
                        <div className="mt-1 flex items-center gap-2">
                          {[1, 2, 3, 4].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setGuestCount(num)}
                              className={`flex-1 rounded-xl py-2 text-xs font-semibold transition-all ${
                                guestCount === num
                                  ? "bg-charcoal text-gold-light shadow-xs"
                                  : "bg-cream text-charcoal/70 border border-gold/20"
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRsvpSent(true)}
                        className="mt-2 w-full rounded-full bg-charcoal py-2.5 text-xs font-semibold text-ivory hover:bg-charcoal-soft transition-colors"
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
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl bg-ivory border border-gold/30 p-4 text-center shadow-xs mt-1"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C]/10 px-3 py-1 text-[10px] font-bold tracking-wider text-[#991B1B]">
                    KHQR • BAKONG
                  </div>
                  <h4 className="font-khmer text-sm font-semibold text-charcoal mt-2">
                    ចងដៃតាមរយៈ KHQR
                  </h4>
                  <p className="text-[11px] text-muted mt-0.5">
                    Send blessings directly to Sokha &amp; Virak
                  </p>

                  {/* Demo-only QR Preview — Clearly labelled non-scannable */}
                  <div className="mx-auto mt-3.5 w-36 h-36 rounded-2xl border-2 border-dashed border-[#C8102E]/45 bg-white p-3 relative flex items-center justify-center shadow-inner">
                    <div className="grid grid-cols-5 gap-1.5 w-full h-full opacity-25">
                      {[
                        1, 1, 1, 0, 1,
                        1, 0, 1, 1, 0,
                        1, 1, 0, 1, 1,
                        0, 1, 1, 0, 1,
                        1, 0, 1, 1, 1,
                      ].map((filled, idx) => (
                        <div
                          key={idx}
                          className={`rounded-[3px] ${
                            filled ? "bg-charcoal" : "bg-cream-dark"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="absolute rounded-md bg-[#C8102E] px-2 py-1 text-[9px] font-khmer font-bold text-white shadow-sm leading-tight text-center">
                      គំរូ / DEMO
                      <br />
                      ស្កេនមិនបាន
                    </span>
                  </div>
                  <p className="mt-3 text-[11px] font-semibold text-charcoal">
                    DEMO PREVIEW (USD / KHR)
                  </p>
                  <p className="text-[10px] text-muted">
                    Real KHQR provided on couple invites
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Navigation Tabs inside Phone */}
          <div className="border-t border-gold/20 bg-ivory/95 px-2.5 py-2">
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "cover", label: "Cover" },
                  { id: "details", label: "Venue" },
                  { id: "rsvp", label: "RSVP" },
                  { id: "khqr", label: "KHQR" },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl py-1.5 text-[10px] font-semibold transition-all ${
                      active
                        ? "bg-charcoal text-gold-light shadow-xs"
                        : "text-muted hover:text-charcoal hover:bg-cream"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Non-overlapping feature badges cleanly below phone at all breakpoints */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2.5 max-w-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-medium text-charcoal shadow-xs">
          <Sparkles className="h-3 w-3 text-gold-dark" />
          <span className="font-khmer">ទម្រង់សាកល្បង</span>
          <span>• Interactive Demo</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal border border-gold/35 px-3 py-1.5 text-[11px] font-medium text-ivory shadow-xs">
          <QrCode className="h-3 w-3 text-gold-light" />
          <span>KHQR (Premium+)</span>
        </span>
      </div>
    </div>
  );
}
