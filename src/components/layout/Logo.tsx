/** Wordmark: an open-scroll glyph plus "BIBLE SECRETS" set in Cinzel. Swap for the official logo file when available. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="size-7 text-gold" aria-hidden="true">
        <path
          d="M5 7c4-1.5 7.5-1 11 1.5C19.5 6 23 5.5 27 7v18c-4-1.5-7.5-1-11 1.5C12.5 24 9 23.5 5 25z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M16 8.5v18" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="4" r="1.6" fill="currentColor" />
      </svg>
      {!compact && (
        <span className="font-display text-[15px] font-bold leading-none tracking-[0.18em] text-ink md:text-base">
          BIBLE <span className="text-gold">SECRETS</span>
        </span>
      )}
    </span>
  );
}
