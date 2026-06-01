import { cn } from "@/lib/utils";

/**
 * Decorative chapter ornament — thin gold rules flanking a centered glyph.
 * Drop in to separate sections like a printed book chapter break.
 */
export function Ornament({
  className,
  children,
  width = "max-w-sm",
}: {
  className?: string;
  children?: React.ReactNode;
  width?: string;
}) {
  return (
    <div className={cn("ornament-divider mx-auto", width, className)}>
      {children ?? (
        <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden>
          <path
            d="M1 7 Q 6 1 11 7 T 21 7"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="11" cy="7" r="1.4" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}

/** Full-width section separator with a centered diamond and fading gold rules. */
export function SectionDivider({ className }: { className?: string }) {
  return (
    <div className={cn("section-divider", className)} aria-hidden>
      <span className="section-divider-rule" />
      <svg width="18" height="18" viewBox="0 0 18 18" className="text-accent/80">
        <path
          d="M9 1 L17 9 L9 17 L1 9 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="9" cy="9" r="1.6" fill="currentColor" />
      </svg>
      <span className="section-divider-rule" />
    </div>
  );
}
