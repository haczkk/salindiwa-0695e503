import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AuthShell } from "./auth.login";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Magrehistro — SalinDiwa" },
      { name: "description", content: "Gumawa ng SalinDiwa account upang mag-ambag ng mga akdang pampanitikan, mga salin sa Filipino, at mga desisyon sa pagsasalin." },
      { property: "og:title", content: "Magrehistro — SalinDiwa" },
      { property: "og:description", content: "Sumali sa SalinDiwa at magsimulang mag-ambag ng mga akda at masining na salin sa Filipino." },
      { property: "og:url", content: "https://salindiwa.lovable.app/auth/register" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://salindiwa.lovable.app/auth/register" }],
  }),
  component: RegisterPage,
});

const schema = z
  .object({
    full_name: z.string().trim().min(2, "Kailangan ang buong pangalan").max(100),
    email: z.string().trim().email("Wastong email kinakailangan").max(255),
    username: z.string().trim().min(3, "Ang username ay dapat may 3+ na karakter").max(50).regex(/^[a-zA-Z0-9_]+$/, "Mga titik, numero, at underscore lamang"),
    password: z.string().min(8, "Hindi bababa sa 8 karakter").max(72),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Hindi tugma ang password" });

function RegisterPage() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", username: "", password: "", confirm: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);

    // Pre-check username availability — profiles table is publicly readable.
    const { data: existing, error: checkErr } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", form.username)
      .maybeSingle();
    if (checkErr) {
      setLoading(false);
      toast.error("Hindi masuri ang username. Subukan muli.");
      return;
    }
    if (existing) {
      setLoading(false);
      toast.error("Nakuha na ang username na ito. Pumili ng iba.");
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: form.full_name, username: form.username },
      },
    });
    setLoading(false);
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("already registered") || msg.includes("already been registered") || msg.includes("user already")) {
        toast.error("Mayroon nang account na gumagamit ng email na ito.");
      } else if (msg.includes("database error") || msg.includes("duplicate") || msg.includes("unique")) {
        toast.error("Nakuha na ang username o email na ito. Pumili ng iba.");
      } else {
        toast.error(error.message);
      }
      return;
    }
    toast.success("Matagumpay ang pagpaparehistro!");
    navigate({ to: "/dashboard" });
  };

  return (
    <AuthShell title="Sumali sa SalinDiwa" subtitle="Magparehistro upang maglathala at makaambag ng panitikan.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Buong Pangalan</Label>
          <Input id="name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground" aria-label="Toggle password">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Hindi bababa sa 8 karakter.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Kumpirmahin ang Password</Label>
          <Input id="confirm" type={show ? "text" : "password"} value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
        </div>
        <Button type="submit" disabled={loading} className="btn-shine w-full bg-gradient-to-br from-accent to-[oklch(0.70_0.13_72)] text-accent-foreground hover:bg-accent font-ui">
          {loading ? "Nagrerehistro…" : "Magrehistro"}
        </Button>
      </form>
      <p className="text-sm text-center text-muted-foreground mt-6">
        Mayroon nang account?{" "}
        <Link to="/auth/login" className="text-accent font-medium hover:underline">Mag-login</Link>
      </p>
    </AuthShell>
  );
}
