"use client";

import { useEffect, useRef } from "react";
import { Music, VolumeX } from "lucide-react";

interface MusicPlayerToggleProps {
  trackName: string;
  isPlaying: boolean;
  onToggle: () => void;
  accentColor: string;
  isDark: boolean;
  audioUrl?: string | null;
  isKh?: boolean;
}

const MELODY_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0];

export function MusicPlayerToggle({
  trackName,
  isPlaying,
  onToggle,
  accentColor,
  isDark,
  audioUrl = null,
  isKh = true,
}: MusicPlayerToggleProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepRef = useRef(0);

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
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <>
      {audioUrl && (
        <audio ref={audioRef} src={audioUrl} loop preload="none" />
      )}
      <div className="sticky bottom-3 left-0 right-0 z-20 flex justify-end px-3 pb-2 pointer-events-none">
        <button
          type="button"
          onClick={onToggle}
          title={trackName}
          aria-label={isPlaying ? `Pause ${trackName}` : `Play ${trackName}`}
          aria-pressed={isPlaying}
          style={{
            borderColor: accentColor,
          }}
          className={`pointer-events-auto inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3 py-1.5 shadow-md backdrop-blur-md transition-transform hover:scale-105 ${
            isDark
              ? "bg-[#1E1914]/92 text-[#FAF4E8]"
              : "bg-[#FFFDF7]/94 text-[#153F35]"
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
          {/* Compact 3-bar equalizer */}
          <span
            aria-hidden="true"
            className="flex h-3.5 items-end gap-[2px]"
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
          <span
            className={`text-xs font-semibold whitespace-nowrap pr-0.5 ${
              isKh ? "font-khmer" : ""
            }`}
          >
            {isPlaying
              ? isKh
                ? "កំពុងចាក់"
                : "Playing"
              : isKh
              ? "តន្ត្រី"
              : "Music"}
          </span>
        </button>
      </div>
    </>
  );
}
