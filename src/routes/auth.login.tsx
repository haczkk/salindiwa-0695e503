import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Eye, EyeOff, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { FadeIn } from "@/components/site/FadeIn";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Mag-login — SalinDiwa" },
      { name: "description", content: "Mag-login sa iyong SalinDiwa account upang mag-ambag ng mga akdang pampanitikan at masining na salin sa wikang Filipino." },
      { property: "og:title", content: "Mag-login — SalinDiwa" },
      { property: "og:description", content: "Mag-login sa iyong SalinDiwa account upang mag-ambag at mamahala ng mga akdang pampanitikan." },
      { property: "og:url", content: "https://salindiwa.lovable.app/auth/login" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://salindiwa.lovable.app/auth/login" }],
  }),
  component: LoginPage,
});

const schema = z.object({
  email: z.string().email("Mangyaring magbigay ng wastong email"),
  password: z.string().min(1, "Kailangan ang password"),
});

function LoginPage() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", remember: true });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Maligayang pagbabalik!");
    navigate({ to: "/dashboard" });
  };

  return (
    <AuthShell
      title="Maligayang Pagbabalik"
      subtitle="Mag-login upang ipagpatuloy ang iyong paglalakbay sa SalinDiwa."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
              aria-label={show ? "Itago ang password" : "Ipakita ang password"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <Checkbox checked={form.remember} onCheckedChange={(v) => setForm({ ...form, remember: !!v })} />
          Tandaan ako
        </label>
        <Button type="submit" disabled={loading} className="btn-shine w-full bg-gradient-to-br from-accent to-[oklch(0.70_0.13_72)] text-accent-foreground hover:bg-accent font-ui">
          {loading ? "Naglo-login…" : "Mag-login"}
        </Button>
      </form>
      <p className="text-sm text-center text-muted-foreground mt-6">
        Wala pang account?{" "}
        <Link to="/auth/register" className="text-accent font-medium hover:underline">
          Magrehistro
        </Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 text-primary-foreground relative overflow-hidden bg-gradient-to-br from-[oklch(0.20_0.05_260)] via-[oklch(0.24_0.06_265)] to-[oklch(0.22_0.05_255)]">
        <div className="absolute inset-0 atmos-grain opacity-[0.22] mix-blend-overlay" />
        <div className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[24rem] w-[24rem] rounded-full bg-[oklch(0.55_0.10_60)]/15 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2 font-display text-2xl font-bold">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-accent to-[oklch(0.68_0.14_70)] text-accent-foreground shadow-[var(--shadow-glow-gold)]">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>
            Salin<span className="text-accent">Diwa</span>
          </span>
        </Link>
        <div className="relative">
          <blockquote className="literary-quote font-serif italic text-2xl leading-relaxed text-primary-foreground/95">
            Sa bawat pagsasalin, may diwang muling isinisilang.
          </blockquote>
          <p className="mt-4 text-sm opacity-70 font-ui tracking-wider">— SalinDiwa</p>
        </div>
        <p className="relative text-xs opacity-60 font-ui">© {new Date().getFullYear()} SalinDiwa</p>
      </div>
      <div className="relative flex items-center justify-center p-6 sm:p-10">
        <FadeIn className="relative w-full max-w-md">
        <Card className="glass-card w-full rounded-2xl">
          <CardContent className="p-8 md:p-10">
            <Link to="/" className="lg:hidden flex items-center gap-2 mb-6 font-display text-xl font-bold">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-accent to-[oklch(0.68_0.14_70)] text-accent-foreground">
                <BookOpen className="h-4 w-4" />
              </span>
              <span>
                Salin<span className="text-accent">Diwa</span>
              </span>
            </Link>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground tracking-tight">{title}</h1>
            <div className="ornament-divider my-4 max-w-[10rem]">
              <span className="text-accent text-sm">✦</span>
            </div>
            <p className="text-sm text-muted-foreground mb-6 font-prose italic">{subtitle}</p>
            {children}
          </CardContent>
        </Card>
        </FadeIn>
      </div>
    </div>
  );
}
