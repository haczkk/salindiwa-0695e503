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
  head: () => ({ meta: [{ title: "Mag-login — SalinDiwa" }] }),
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
    <div className="min-h-dvh grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_20%,_var(--gold)_0,_transparent_50%)]" />
        <Link to="/" className="relative flex items-center gap-2 font-display text-2xl font-bold">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>
            Salin<span className="text-accent">Diwa</span>
          </span>
        </Link>
        <div className="relative">
          <p className="font-serif italic text-2xl leading-relaxed">
            "Sa bawat pagsasalin, may diwang muling isinisilang."
          </p>
          <p className="mt-3 text-sm opacity-70 font-ui">— SalinDiwa</p>
        </div>
        <p className="relative text-xs opacity-60 font-ui">© {new Date().getFullYear()} SalinDiwa</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10 bg-background">
        <FadeIn className="w-full max-w-md">
        <Card className="w-full border-border bg-card shadow-[var(--shadow-book)]">
          <CardContent className="p-8">
            <Link to="/" className="lg:hidden flex items-center gap-2 mb-6 font-display text-xl font-bold">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <BookOpen className="h-4 w-4" />
              </span>
              <span>
                Salin<span className="text-accent">Diwa</span>
              </span>
            </Link>
            <h1 className="font-display text-3xl font-bold text-foreground">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground mb-6">{subtitle}</p>
            {children}
          </CardContent>
        </Card>
        </FadeIn>
      </div>
    </div>
  );
}
