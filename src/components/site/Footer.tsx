import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary/40 mt-24">
      <div className="container mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold">
              Salin<span className="text-accent">Diwa</span>
            </span>
          </div>
          <p className="font-serif italic text-sm text-muted-foreground max-w-md">
            "Sa bawat salita, isang diwang ipinapanatili."
          </p>
          <p className="text-xs text-muted-foreground font-ui">
            © {new Date().getFullYear()} SalinDiwa. Lahat ng karapatan ay nakalaan.
          </p>
        </div>
      </div>
    </footer>
  );
}
