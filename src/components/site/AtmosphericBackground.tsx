/**
 * Global atmospheric background — sits behind every page.
 * Layers (back to front):
 *  1. Deep navy base gradient (radial vignette warmed by gold).
 *  2. Subtle SVG paper-grain noise for a parchment-under-glass feel.
 *  3. Faint blurred manuscript text glyphs (very low opacity).
 *  4. Floating golden bokeh / candlelight orbs (animated drift).
 *  5. Soft ink-wash splotches at edges.
 *
 * Fixed full-viewport, pointer-events-none, z -10 so content sits above it.
 */
export function AtmosphericBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base radial vignette */}
      <div className="absolute inset-0 atmos-base" />

      {/* Parchment grain */}
      <div className="absolute inset-0 atmos-grain opacity-[0.18] mix-blend-overlay" />

      {/* Faint manuscript text wash */}
      <div className="absolute inset-0 atmos-manuscript opacity-[0.05]" />

      {/* Ink wash splotches */}
      <div className="absolute -top-32 -left-24 h-[44rem] w-[44rem] rounded-full atmos-ink-1" />
      <div className="absolute -bottom-40 -right-24 h-[40rem] w-[40rem] rounded-full atmos-ink-2" />

      {/* Candlelight bokeh */}
      <span className="atmos-bokeh atmos-bokeh-a" />
      <span className="atmos-bokeh atmos-bokeh-b" />
      <span className="atmos-bokeh atmos-bokeh-c" />
      <span className="atmos-bokeh atmos-bokeh-d" />

      {/* Floating page silhouettes */}
      <span className="atmos-page atmos-page-a" />
      <span className="atmos-page atmos-page-b" />
      <span className="atmos-page atmos-page-c" />
    </div>
  );
}
