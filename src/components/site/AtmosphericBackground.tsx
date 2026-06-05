/**
 * Global atmospheric background — a quiet, premium literary archive feel.
 * Deep navy base, warm gold glows, soft parchment grain, and faint
 * Baybayin-inspired glyph accents anchored in the corners.
 * No floating text, no fake page silhouettes — minimal and authentic.
 */
export function AtmosphericBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Deep navy base with warm radial vignettes */}
      <div className="absolute inset-0 atmos-base" />

      {/* Subtle parchment grain */}
      <div className="absolute inset-0 atmos-grain opacity-[0.12] mix-blend-overlay" />

      {/* Soft warm light pools — like distant candlelight */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[60rem] w-[60rem] rounded-full atmos-glow-top" />
      <div className="absolute -bottom-40 -left-32 h-[40rem] w-[40rem] rounded-full atmos-glow-bl" />
      <div className="absolute top-1/3 -right-32 h-[36rem] w-[36rem] rounded-full atmos-glow-br" />

      {/* Baybayin-inspired decorative glyph corners (very faint, static) */}
      <svg
        className="absolute top-8 left-8 h-24 w-24 text-[oklch(0.80_0.14_80)] opacity-[0.07]"
        viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2"
      >
        <path d="M20 30 Q35 15 50 30 T80 30" />
        <path d="M20 50 Q35 35 50 50 T80 50" />
        <circle cx="25" cy="72" r="2.5" fill="currentColor" />
        <path d="M35 72 Q50 60 65 72" />
        <circle cx="75" cy="72" r="2.5" fill="currentColor" />
      </svg>
      <svg
        className="absolute bottom-8 right-8 h-28 w-28 text-[oklch(0.80_0.14_80)] opacity-[0.06] rotate-180"
        viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2"
      >
        <path d="M15 25 Q40 10 60 25 T90 25" />
        <circle cx="20" cy="50" r="3" fill="currentColor" />
        <path d="M30 50 Q50 35 70 50" />
        <circle cx="80" cy="50" r="3" fill="currentColor" />
        <path d="M15 75 Q40 60 60 75 T90 75" />
      </svg>
    </div>
  );
}
