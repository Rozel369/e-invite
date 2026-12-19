interface SectionDividerProps {
  className?: string;
}

/**
 * Subtle Khmer-inspired kbach diamond hairline divider used between homepage
 * sections so vertical transitions feel intentionally crafted.
 */
export function SectionDivider({ className = "" }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center justify-center gap-3 px-6 max-w-md mx-auto ${className}`}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/45 to-gold/70" />
      <svg
        width="36"
        height="14"
        viewBox="0 0 36 14"
        fill="none"
        className="text-gold shrink-0"
      >
        <path
          d="M18 1L23 7L18 13L13 7L18 1Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="rgba(200,163,92,0.18)"
        />
        <circle cx="18" cy="7" r="1.6" fill="#153F35" />
        <path
          d="M9 7L5 4.5L1 7L5 9.5L9 7Z"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.7"
        />
        <path
          d="M27 7L31 4.5L35 7L31 9.5L27 7Z"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.7"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/45 to-gold/70" />
    </div>
  );
}
