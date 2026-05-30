import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Menu, X, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const links = [
  { to: "/", label: "Tahanan", hash: "" },
  { to: "/", label: "Tungkol", hash: "#about" },
  { to: "/", label: "Video", hash: "#video" },
  { to: "/", label: "Pangkat", hash: "#team" },
  { to: "/aklatan", label: "Aklatan", hash: "" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Matagumpay na umalis sa sistema");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Salin<span className="text-accent">Diwa</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Pangunahing nabigasyon">
          {links.map((l) => {
            const href = l.hash ? `${l.to}${l.hash}` : l.to;
            const active = pathname === l.to && !l.hash;
            return (
              <a
                key={l.label}
                href={href}
                className={`relative px-3 py-2 text-sm font-ui font-medium transition-colors hover:text-accent ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                {l.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="font-ui">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm" className="font-ui gap-1.5">
                <LogOut className="h-4 w-4" /> Umalis
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="font-ui">
                <Link to="/auth/login">Mag-login</Link>
              </Button>
              <Button asChild size="sm" className="font-ui bg-accent text-accent-foreground hover:bg-accent/90">
                <Link to="/auth/register">Magrehistro</Link>
              </Button>
            </>
          )}
        </div>

        <button
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Isara ang menu" : "Buksan ang menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 px-4 py-3 animate-fade-up">
          <nav className="flex flex-col gap-1" aria-label="Mobile na nabigasyon">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.hash ? `${l.to}${l.hash}` : l.to}
                onClick={() => setOpen(false)}
                className="px-3 py-2 rounded-md text-sm font-ui font-medium text-foreground hover:bg-secondary"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 pt-2 border-t border-border">
              {user ? (
                <>
                  <Button asChild variant="ghost" size="sm" className="justify-start">
                    <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
                  </Button>
                  <Button onClick={() => { handleLogout(); setOpen(false); }} variant="outline" size="sm">
                    Umalis
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm" className="justify-start">
                    <Link to="/auth/login" onClick={() => setOpen(false)}>Mag-login</Link>
                  </Button>
                  <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                    <Link to="/auth/register" onClick={() => setOpen(false)}>Magrehistro</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
