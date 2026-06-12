import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/categories";
import { createLiteraryWork, type TranslationDecisionInput, type WorkCategory } from "@/lib/literary-works";
import { toast } from "sonner";
import { FadeIn } from "@/components/site/FadeIn";

export const Route = createFileRoute("/dashboard/create")({
  head: () => ({
    meta: [
      { title: "Magdagdag ng Akda — SalinDiwa" },
      { name: "description", content: "Magdagdag ng bagong akdang pampanitikan sa SalinDiwa kasama ang orihinal, salin sa Filipino, at mga desisyon sa pagsasalin." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Magdagdag ng Akda — SalinDiwa" },
      { property: "og:description", content: "Mag-submit ng bagong akdang pampanitikan kasama ang salin at mga desisyon sa pagsasalin." },
      { property: "og:url", content: "https://salindiwa.lovable.app/dashboard/create" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://salindiwa.lovable.app/dashboard/create" }],
  }),
  component: CreateWorkPage,
});

const decisionSchema = z.object({
  original_text: z.string().trim().min(1, "Kailangan ang orihinal na teksto"),
  translated_text: z.string().trim().min(1, "Kailangan ang salin sa Filipino"),
  explanation: z.string().trim().min(1, "Kailangan ang paliwanag"),
});

const workSchema = z.object({
  title: z.string().trim().min(1, "Kailangan ang pamagat").max(200),
  author: z.string().trim().min(1, "Kailangan ang may-akda").max(200),
  category: z.enum([
    "tula",
    "maikling_kuwento",
    "sanaysay",
    "nobela",
    "dula",
    "talumpati",
    "iba_pa",
  ] as const),
  description: z.string().trim().min(1, "Kailangan ang paglalarawan").max(2000),
  english_content: z.string().trim().min(1, "Kailangan ang bersyong Ingles"),
  filipino_content: z.string().trim().min(1, "Kailangan ang bersyong Filipino"),
  decisions: z.array(decisionSchema),
});

const emptyDecision = (): TranslationDecisionInput => ({
  original_text: "",
  translated_text: "",
  explanation: "",
});

function CreateWorkPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "" as WorkCategory | "",
    description: "",
    english_content: "",
    filipino_content: "",
  });
  const [decisions, setDecisions] = useState<TranslationDecisionInput[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      toast.error("Kailangan mong mag-login upang makapagdagdag ng akda.");
      navigate({ to: "/auth/login" });
    }
  }, [user, loading, navigate]);

  const addDecision = () => setDecisions((prev) => [...prev, emptyDecision()]);

  const removeDecision = (index: number) =>
    setDecisions((prev) => prev.filter((_, i) => i !== index));

  const updateDecision = (index: number, field: keyof TranslationDecisionInput, value: string) =>
    setDecisions((prev) => prev.map((d, i) => (i === index ? { ...d, [field]: value } : d)));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const parsed = workSchema.safeParse({ ...form, decisions });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      console.info("[CreateWork] Submitting literary work…");
      const work = await createLiteraryWork(user.id, parsed.data);
      await queryClient.invalidateQueries({ queryKey: ["my-works"] });
      await queryClient.invalidateQueries({ queryKey: ["works", "approved"] });
      console.info("[CreateWork] Work created:", work.id);
      toast.success("Matagumpay na naisumite ang akda!");
      navigate({ to: "/aklatan/$workId", params: { workId: work.id } });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Hindi naisumite ang akda";
      console.error("[CreateWork] Submission failed:", err);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) {
    return <div className="min-h-dvh flex items-center justify-center text-muted-foreground">Naglo-load…</div>;
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-12 max-w-3xl">
        <FadeIn>
        <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3 font-ui">
          <Link to="/dashboard">
            <ArrowLeft className="mr-1 h-4 w-4" /> Dashboard
          </Link>
        </Button>

        <div className="mb-8">
          <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Bagong Akda</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-foreground">Magdagdag ng Akda</h1>
          <p className="mt-2 text-muted-foreground">
            Isumite ang iyong akda kasama ang salin at mga desisyon sa pagsasalin.
          </p>
        </div>
        </FadeIn>

        <FadeIn delay={0.12}>
        <form onSubmit={onSubmit} className="space-y-8">
          <Card className="glass-card rounded-xl">
            <CardHeader>
              <CardTitle className="font-display text-xl">Pangunahing Impormasyon</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Pamagat *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Hal. The Road Not Taken"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="author">May-akda *</Label>
                <Input
                  id="author"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  placeholder="Hal. Robert Frost"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Kategorya *</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v as WorkCategory })}
                  required
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Pumili ng kategorya" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CATEGORY_LABELS[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Paglalarawan *</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Maikling paglalarawan ng akda…"
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card rounded-xl">
            <CardHeader>
              <CardTitle className="font-display text-xl">English Version *</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.english_content}
                onChange={(e) => setForm({ ...form, english_content: e.target.value })}
                placeholder="Ilagay ang buong teksto sa Ingles…"
                rows={12}
                className="font-body leading-relaxed"
                required
              />
            </CardContent>
          </Card>

          <Card className="glass-card rounded-xl">
            <CardHeader>
              <CardTitle className="font-display text-xl">Filipino Translation *</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.filipino_content}
                onChange={(e) => setForm({ ...form, filipino_content: e.target.value })}
                placeholder="Ilagay ang buong salin sa Filipino…"
                rows={12}
                className="font-body leading-relaxed"
                required
              />
            </CardContent>
          </Card>

          <Card className="glass-card rounded-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="font-display text-xl">Desisyon sa Pagsasalin</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addDecision} className="font-ui">
                <Plus className="mr-1 h-4 w-4" /> Magdagdag
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {decisions.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  Walang desisyon sa pagsasalin. Pindutin ang "Magdagdag" upang magdagdag ng entry.
                </p>
              ) : (
                decisions.map((d, i) => (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-3 relative">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-ui font-semibold text-accent">Desisyon #{i + 1}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDecision(i)}
                        className="text-destructive hover:text-destructive font-ui"
                        aria-label={`Alisin ang desisyon ${i + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`orig-${i}`}>Orihinal na Teksto</Label>
                      <Input
                        id={`orig-${i}`}
                        value={d.original_text}
                        onChange={(e) => updateDecision(i, "original_text", e.target.value)}
                        placeholder="Hal. road"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`trans-${i}`}>Salin sa Filipino</Label>
                      <Input
                        id={`trans-${i}`}
                        value={d.translated_text}
                        onChange={(e) => updateDecision(i, "translated_text", e.target.value)}
                        placeholder="Hal. daan"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`expl-${i}`}>Paliwanag</Label>
                      <Textarea
                        id={`expl-${i}`}
                        value={d.explanation}
                        onChange={(e) => updateDecision(i, "explanation", e.target.value)}
                        placeholder="Ipaliwanag ang dahilan ng desisyong ito…"
                        rows={3}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end pb-8">
            <Button type="button" variant="outline" asChild className="font-ui">
              <Link to="/dashboard">Kanselahin</Link>
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="btn-shine bg-gradient-to-br from-accent to-[oklch(0.70_0.13_72)] text-accent-foreground hover:bg-accent font-ui"
            >
              {submitting ? "Isinusumite…" : "Isumite ang Akda"}
            </Button>
          </div>
        </form>
        </FadeIn>
      </main>
      <Footer />
    </div>
  );
}
