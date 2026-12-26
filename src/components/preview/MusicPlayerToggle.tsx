"use client";

import { useEffect, useRef, useState } from "react";
import { Music, VolumeX } from "lucide-react";

interface MusicPlayerToggleProps {
  trackName: string;
  isPlaying: boolean;
  onToggle: () => void;
  accentColor: string;
  isDark: boolean;
  audioUrl?: string | null;
  isKh?: boolean;
  surfaceBg?: string;
  borderColor?: string;
}

const MELODY_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0];
const IDLE_COLLAPSE_MS = 3000;

export function MusicPlayerToggle({
  trackName,
  isPlaying,
  onToggle,
  accentColor,
  isDark,
  audioUrl = null,
  isKh = true,
  surfaceBg,
  borderColor,
}: MusicPlayerToggleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepRef = useRef(0);
  const [expanded, setExpanded] = useState(true);

  // Schedule auto-collapse to icon-only after 3s idle
  useEffect(() => {
    if (!expanded) return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setExpanded(false);
    }, IDLE_COLLAPSE_MS);
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [expanded, isPlaying]);

  useEffect(() => {
    if (audioUrl) {
      const el = audioRef.current;
      if (!el) return;
      if (isPlaying) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
      return;
    }

    const stopAudio = () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state === "running") {
        audioCtxRef.current.suspend().catch(() => {});
      }
    };

    if (!isPlaying) {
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
        const freq = MELODY_NOTES[stepRef.current % MELODY_NOTES.length];
        stepRef.current += 1;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.03, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.2);
      };

      playChime();
      timerRef.current = setInterval(playChime, 1100);
    } catch {
      // Ignore Web Audio restrictions when autoplay is blocked
    }

    return () => {
      stopAudio();
    };
  }, [isPlaying, audioUrl]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleClick = () => {
    setExpanded(true);
    onToggle();
  };

  const labelText = isPlaying
    ? isKh
      ? "កំពុងចាក់ / Playing"
      : "Playing / កំពុងចាក់"
    : isKh
    ? "ភ្លេង / Music"
    : "Music / ភ្លេង";

  const ariaLabel = isPlaying
    ? `Pause ${trackName} (កំពុងចាក់ / Playing)`
    : `Play ${trackName} (ភ្លេង / Music)`;

  return (
    <>
      {audioUrl && (
        <audio ref={audioRef} src={audioUrl} loop preload="none" />
      )}
      <div
        style={{
          backgroundColor: surfaceBg ?? (isDark ? "#17120E" : "#FAF6EE"),
          borderColor: borderColor ?? `${accentColor}40`,
        }}
        className="shrink-0 z-20 flex items-center justify-end border-t px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <button
          type="button"
          onClick={handleClick}
          onMouseEnter={() => setExpanded(true)}
          onFocus={() => setExpanded(true)}
          title={trackName}
          aria-label={ariaLabel}
          aria-pressed={isPlaying}
          style={{
            borderColor: accentColor,
          }}
          className={`inline-flex min-h-[40px] items-center rounded-full border shadow-sm backdrop-blur-md transition-all duration-200 motion-reduce:transition-none ${
            expanded ? "gap-2 px-3 py-1.5" : "justify-center w-10 h-10 p-0"
          } ${
            isDark
              ? "bg-[#1E1914]/95 text-[#FAF4E8]"
              : "bg-[#FFFDF7]/96 text-[#153F35]"
          }`}
        >
          <span
            style={{ backgroundColor: accentColor }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-charcoal"
          >
            {isPlaying ? (
              <Music className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </span>
          {expanded && (
            <>
              <span
                aria-hidden="true"
                className="flex h-3.5 items-end gap-[2px] shrink-0"
              >
                <span
                  style={{ backgroundColor: accentColor }}
                  className={`w-[2.5px] h-full rounded-full origin-bottom ${
                    isPlaying ? "animate-eq-1" : "scale-y-35 opacity-50"
                  }`}
                />
                <span
                  style={{ backgroundColor: accentColor }}
                  className={`w-[2.5px] h-full rounded-full origin-bottom ${
                    isPlaying ? "animate-eq-2" : "scale-y-50 opacity-50"
                  }`}
                />
                <span
                  style={{ backgroundColor: accentColor }}
                  className={`w-[2.5px] h-full rounded-full origin-bottom ${
                    isPlaying ? "animate-eq-3" : "scale-y-35 opacity-50"
                  }`}
                />
              </span>
              <span className="text-xs font-semibold whitespace-nowrap pr-0.5 font-khmer">
                {labelText}
              </span>
            </>
          )}
        </button>
      </div>
    </>
  );
}
