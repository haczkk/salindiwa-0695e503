import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, BookOpen, Languages, ScrollText } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORY_LABELS } from "@/lib/categories";

export const Route = createFileRoute("/aklatan/$workId")({
  head: () => ({
    meta: [
      { title: "Akda — SalinDiwa" },
      { name: "description", content: "Basahin ang akda sa Ingles at Filipino kasama ang Desisyon sa Pagsasalin." },
    ],
  }),
  component: WorkPage,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center">May problema sa pag-load: {error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <p className="font-display text-3xl">Hindi natagpuan ang akda</p>
      <Link to="/aklatan" className="text-accent underline mt-4 inline-block">Bumalik sa Aklatan</Link>
    </div>
  ),
});

function WorkPage() {
  const { workId } = Route.useParams();
  const [lang, setLang] = useState<"en" | "fil">("fil");

  const { data, isLoading } = useQuery({
    queryKey: ["work", workId],
    queryFn: async () => {
      const [workRes, decRes] = await Promise.all([
        supabase.from("literary_works").select("*").eq("id", workId).eq("status", "approved").maybeSingle(),
        supabase.from("translation_decisions").select("*").eq("work_id", workId).order("position"),
      ]);
      if (workRes.error) throw workRes.error;
      if (!workRes.data) throw notFound();
      if (decRes.error) throw decRes.error;
      return { work: workRes.data, decisions: decRes.data ?? [] };
    },
  });

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1">
        {isLoading || !data ? (
          <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Naglo-load…</div>
        ) : (
          <>
            <section className="border-b border-border bg-secondary/30">
              <div className="container mx-auto px-4 sm:px-6 py-12 md:py-16">
                <Button asChild variant="ghost" size="sm" className="mb-6 -ml-3 font-ui">
                  <Link to="/aklatan"><ArrowLeft className="mr-1 h-4 w-4" /> Aklatan</Link>
                </Button>
                <div className="max-w-3xl">
                  <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 font-ui">
                    {CATEGORY_LABELS[data.work.category] ?? data.work.category}
                  </Badge>
                  <h1 className="mt-4 font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                    {data.work.title}
                  </h1>
                  <p className="mt-3 font-serif italic text-xl text-muted-foreground">ni {data.work.author}</p>
                  {data.work.description && (
                    <p className="mt-4 font-body text-muted-foreground max-w-2xl">{data.work.description}</p>
                  )}
                  <p className="mt-3 text-xs font-ui uppercase tracking-wider text-muted-foreground">
                    Idinagdag noong {new Date(data.work.created_at).toLocaleDateString("fil-PH", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                </div>
              </div>
            </section>

            <section className="container mx-auto px-4 sm:px-6 py-12">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-8">
                <div className="flex items-center gap-2 text-foreground">
                  <BookOpen className="h-5 w-5 text-accent" />
                  <h2 className="font-display text-2xl font-bold">Bersyon na Binabasa</h2>
                </div>
                <LanguageToggle value={lang} onChange={setLang} />
              </div>

              <article
                key={lang}
                className="prose-literary max-w-3xl mx-auto bg-card border border-border/70 rounded-lg p-8 md:p-12 shadow-[var(--shadow-card)] animate-fade-up"
              >
                <p className="text-xs font-ui uppercase tracking-[0.25em] text-accent mb-6">
                  {lang === "en" ? "English Version" : "Bersyong Filipino"}
                </p>
                <div className="whitespace-pre-wrap font-body text-foreground/90 text-lg leading-[1.9]">
                  {lang === "en" ? data.work.english_content : data.work.filipino_content}
                </div>
              </article>
            </section>

            <section className="container mx-auto px-4 sm:px-6 pb-20">
              <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 text-accent mb-2">
                    <ScrollText className="h-5 w-5" />
                    <p className="font-ui text-xs uppercase tracking-[0.3em]">Pagninilay</p>
                  </div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
                    Desisyon sa Pagsasalin
                  </h2>
                  <div className="ornament-divider my-5 max-w-sm mx-auto">
                    <Languages className="h-4 w-4" />
                  </div>
                  <p className="font-body text-muted-foreground">
                    Sulyap sa mga piniling salita at paraan ng pagsasalin para sa akdang ito.
                  </p>
                </div>

                {data.decisions.length === 0 ? (
                  <p className="text-center text-muted-foreground italic">Wala pang naitalang desisyon sa pagsasalin.</p>
                ) : (
                  <Accordion type="single" collapsible className="space-y-3">
                    {data.decisions.map((d, i) => (
                      <AccordionItem
                        key={d.id}
                        value={d.id}
                        className="bg-card border border-border/70 rounded-lg px-5 shadow-[var(--shadow-card)]"
                      >
                        <AccordionTrigger className="hover:no-underline py-5 text-left">
                          <div className="flex items-start gap-3">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent text-xs font-ui font-bold">
                              {i + 1}
                            </span>
                            <div>
                              <p className="font-serif italic text-foreground/90 text-base">
                                "{d.original_text}"
                              </p>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pl-10 pb-6 space-y-4">
                          <div>
                            <p className="text-xs font-ui uppercase tracking-wider text-accent mb-1">Salin sa Filipino</p>
                            <p className="font-serif text-foreground text-base">"{d.translated_text}"</p>
                          </div>
                          <div>
                            <p className="text-xs font-ui uppercase tracking-wider text-accent mb-1">Paliwanag</p>
                            <p className="font-body text-muted-foreground leading-relaxed">{d.explanation}</p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

function LanguageToggle({ value, onChange }: { value: "en" | "fil"; onChange: (v: "en" | "fil") => void }) {
  return (
    <div
      role="tablist"
      aria-label="Pumili ng wika"
      className="inline-flex p-1 rounded-full bg-secondary border border-border"
    >
      <button
        role="tab"
        aria-selected={value === "en"}
        onClick={() => onChange("en")}
        className={`px-5 py-2 rounded-full text-sm font-ui font-semibold transition-all ${
          value === "en" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        English
      </button>
      <button
        role="tab"
        aria-selected={value === "fil"}
        onClick={() => onChange("fil")}
        className={`px-5 py-2 rounded-full text-sm font-ui font-semibold transition-all ${
          value === "fil" ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Filipino
      </button>
    </div>
  );
}
