import { Link, useRouterState } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { BookOpen, Menu, X, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useIsOwner } from "@/lib/owner";
import { supabase } from "@/integrations/supabase/client";
import { scrollToSection, type HomeSectionId } from "@/lib/scroll-to-section";
import { toast } from "sonner";

type NavItem =
  | { kind: "home"; label: string }
  | { kind: "section"; label: string; sectionId: HomeSectionId }
  | { kind: "route"; label: string; to: "/aklatan" };

const navItems: NavItem[] = [
  { kind: "home", label: "Tahanan" },
  { kind: "section", label: "Tungkol", sectionId: "tungkol" },
  { kind: "section", label: "Video", sectionId: "video" },
  { kind: "section", label: "Pangkat", sectionId: "pangkat" },
  { kind: "route", label: "Aklatan", to: "/aklatan" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const isOwner = useIsOwner();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isHome = pathname === "/";

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Matagumpay na umalis sa sistema");
  };

  const handleNavClick = useCallback(
    (item: NavItem) => (e: React.MouseEvent) => {
      if (item.kind === "home" && isHome) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        setOpen(false);
      }
    },
    [isHome],
  );

  const navLinkClass = (active: boolean) =>
    `nav-link px-3 py-2 text-sm font-ui font-medium transition-colors hover:text-accent ${
      active ? "text-foreground" : "text-muted-foreground"
    }`;

  const renderNavItem = (item: NavItem) => {
    if (item.kind === "route") {
      return (
        <Link key={item.label} to={item.to} className={navLinkClass(pathname === item.to)} onClick={() => setOpen(false)}>
          {item.label}
        </Link>
      );
    }

    if (item.kind === "home") {
      return (
        <Link key={item.label} to="/" className={navLinkClass(isHome)} onClick={handleNavClick(item)}>
          {item.label}
        </Link>
      );
    }

    return (
      <Link
        key={item.label}
        to="/"
        hash={item.sectionId}
        className={navLinkClass(false)}
        onClick={(e) => {
          if (isHome) {
            e.preventDefault();
            scrollToSection(item.sectionId);
          }
          setOpen(false);
        }}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-accent/15 bg-background/55 backdrop-blur-xl supports-[backdrop-filter]:bg-background/45 shadow-[0_1px_0_oklch(0.80_0.14_80/0.08)]">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-accent to-[oklch(0.68_0.14_70)] text-accent-foreground shadow-[var(--shadow-glow-gold)] transition-transform group-hover:scale-105 group-hover:rotate-[-3deg]">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Salin<span className="text-accent">Diwa</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Pangunahing nabigasyon">
          {navItems.map(renderNavItem)}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="font-ui">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              {isOwner && (
                <>
                  <Button asChild variant="ghost" size="sm" className="font-ui gap-1.5 text-accent">
                    <Link to="/moderation"><ShieldCheck className="h-4 w-4" /> Moderation</Link>
                  </Button>
                  <Button asChild variant="ghost" size="sm" className="font-ui text-accent">
                    <Link to="/owner/users">Users</Link>
                  </Button>
                </>
              )}
              <Button onClick={handleLogout} variant="outline" size="sm" className="font-ui gap-1.5">
                <LogOut className="h-4 w-4" /> Umalis
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="font-ui">
                <Link to="/auth/login">Mag-login</Link>
              </Button>
              <Button asChild size="sm" className="btn-shine font-ui bg-gradient-to-br from-accent to-[oklch(0.70_0.13_72)] text-accent-foreground hover:bg-accent">
                <Link to="/auth/register">Magrehistro</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Isara ang menu" : "Buksan ang menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          <span className="sr-only">{open ? "Isara ang menu" : "Buksan ang menu"}</span>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 px-4 py-3 animate-fade-up">
          <nav className="flex flex-col gap-1" aria-label="Mobile na nabigasyon">
            {navItems.map((item) => {
              if (item.kind === "route") {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="px-3 py-2 rounded-md text-sm font-ui font-medium text-foreground hover:bg-secondary"
                  >
                    {item.label}
                  </Link>
                );
              }
              if (item.kind === "home") {
                return (
                  <Link
                    key={item.label}
                    to="/"
                    onClick={handleNavClick(item)}
                    className="px-3 py-2 rounded-md text-sm font-ui font-medium text-foreground hover:bg-secondary"
                  >
                    {item.label}
                  </Link>
                );
              }
              return (
                <Link
                  key={item.label}
                  to="/"
                  hash={item.sectionId}
                  onClick={(e) => {
                    if (isHome) {
                      e.preventDefault();
                      scrollToSection(item.sectionId);
                    }
                    setOpen(false);
                  }}
                  className="px-3 py-2 rounded-md text-sm font-ui font-medium text-foreground hover:bg-secondary"
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 flex flex-col gap-2 pt-2 border-t border-border">
              {user ? (
                <>
                  <Button asChild variant="ghost" size="sm" className="justify-start">
                    <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
                  </Button>
                  {isOwner && (
                    <>
                      <Button asChild variant="ghost" size="sm" className="justify-start gap-1.5 text-accent">
                        <Link to="/moderation" onClick={() => setOpen(false)}>
                          <ShieldCheck className="h-4 w-4" /> Moderation
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm" className="justify-start text-accent">
                        <Link to="/owner/users" onClick={() => setOpen(false)}>Users</Link>
                      </Button>
                    </>
                  )}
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
