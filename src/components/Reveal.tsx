"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
}

/**
 * Reliable scroll-reveal wrapper that:
 * - Reveals immediately if prefers-reduced-motion is enabled
 * - Triggers on IntersectionObserver with generous rootMargin
 * - Guarantees visibility via fallback timeout so content is never left
 *   washed-out or invisible after reload, hash anchor jump, or fast scroll.
 */
export function Reveal({
  children,
  className = "",
  delayMs = 0,
  yOffset = 14,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId: number | null = null;
    if (prefersReduced || el.getBoundingClientRect().top < window.innerHeight + 120) {
      rafId = window.requestAnimationFrame(() => setVisible(true));
      return () => {
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );

    observer.observe(el);

    // Fallback safety timer — content must NEVER remain dimmed/invisible
    const fallbackTimer = window.setTimeout(() => {
      setVisible(true);
      observer.disconnect();
    }, 850 + delayMs);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [delayMs]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0,0,0)" : `translate3d(0,${yOffset}px,0)`,
        transitionProperty: "opacity, transform",
        transitionDuration: "500ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: visible ? `${delayMs}ms` : "0ms",
      }}
      className={className}
    >
      {children}
    </div>
  );
}
