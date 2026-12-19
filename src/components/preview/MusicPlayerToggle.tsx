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
}

const MELODY_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0];

export function MusicPlayerToggle({
  trackName,
  isPlaying,
  onToggle,
  accentColor,
  isDark,
  audioUrl = null,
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
      <button
        type="button"
        onClick={onToggle}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        style={{
          borderColor: accentColor,
        }}
        className={`sticky bottom-4 float-right mr-4 z-20 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2 shadow-lg backdrop-blur-md transition-transform hover:scale-105 ${
          isDark
            ? "bg-[#1C1611]/90 text-[#FAF4E8]"
            : "bg-[#FFFDF9]/92 text-[#1C1B1A]"
        }`}
      >
        <span
          style={{ backgroundColor: accentColor }}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-charcoal ${
            isPlaying ? "animate-spin [animation-duration:6s]" : ""
          }`}
        >
          {isPlaying ? (
            <Music className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
        </span>
        <span className="text-left leading-tight pr-1">
          <span className="block text-[10px] font-semibold max-w-[130px] truncate">
            {trackName}
          </span>
          <span className="block text-[9px] opacity-70">
            {isPlaying ? "Playing melody" : "Music paused"}
          </span>
        </span>
      </button>
    </>
  );
}
