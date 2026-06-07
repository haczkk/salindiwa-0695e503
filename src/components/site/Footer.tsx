import { BookOpen, Feather } from "lucide-react";
import { Ornament } from "./Ornament";

export function Footer() {
  return (
    <footer className="relative mt-24">
      {/* Soft, blended hand-off — replaces the previous hard border line */}
      <div aria-hidden className="absolute inset-x-0 -top-24 h-24 pointer-events-none bg-gradient-to-b from-transparent to-background/70" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      <div className="container mx-auto px-4 sm:px-6 py-14">

        <Ornament className="mb-8" width="max-w-xs">
          <Feather className="h-4 w-4 text-accent" />
        </Ornament>
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-accent to-[oklch(0.68_0.14_70)] text-accent-foreground">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Salin<span className="text-accent">Diwa</span>
            </span>
          </div>
          <blockquote className="literary-quote max-w-md text-base text-foreground/85">
            Sa bawat salita, isang diwang ipinapanatili.
          </blockquote>
          <p className="text-xs text-muted-foreground font-ui tracking-wide">
            © {new Date().getFullYear()} SalinDiwa. Lahat ng karapatan ay nakalaan.
          </p>
        </div>
      </div>
    </footer>
  );
}
