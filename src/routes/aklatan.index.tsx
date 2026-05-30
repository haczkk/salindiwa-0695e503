import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Search, BookOpen, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/categories";

export const Route = createFileRoute("/aklatan/")({
  head: () => ({
    meta: [
      { title: "Aklatan ng SalinDiwa — Mga Akdang Pampanitikan" },
      { name: "description", content: "Pinalapatang koleksyon ng mga akdang pampanitikan sa Ingles at Filipino." },
      { property: "og:title", content: "Aklatan ng SalinDiwa" },
      { property: "og:description", content: "Tuklasin ang mga akdang pampanitikan at kanilang salin." },
    ],
  }),
  component: Aklatan,
  errorComponent: ({ error }) => (
    <div className="p-10 text-center">Hindi nai-load ang aklatan: {error.message}</div>
  ),
});

function Aklatan() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const { data: works, isLoading } = useQuery({
    queryKey: ["works", "approved"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("literary_works")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (works ?? []).filter((w) => {
      const matchCat = category === "all" || w.category === category;
      const matchQ = !q || w.title.toLowerCase().includes(q) || w.author.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [works, query, category]);

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-border bg-secondary/30">
          <div className="container mx-auto px-4 sm:px-6 py-16 md:py-20 text-center">
            <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Koleksyon</p>
            <h1 className="mt-3 font-display text-5xl md:text-6xl font-bold text-foreground animate-fade-up">
              Aklatan ng SalinDiwa
            </h1>
            <div className="ornament-divider my-6 max-w-md mx-auto">
              <BookOpen className="h-4 w-4" />
            </div>
            <p className="max-w-2xl mx-auto font-body text-muted-foreground">
              Isang pinalapatang koleksyon ng mga akdang pampanitikan at ang kanilang salin sa wikang Filipino.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col gap-4">
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Maghanap ayon sa pamagat o may-akda…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 h-11 bg-card border-border"
                aria-label="Search literary works"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <CategoryChip active={category === "all"} onClick={() => setCategory("all")}>Lahat</CategoryChip>
              {CATEGORIES.map((c) => (
                <CategoryChip key={c} active={category === c} onClick={() => setCategory(c)}>
                  {CATEGORY_LABELS[c]}
                </CategoryChip>
              ))}
            </div>
          </div>

          <div className="mt-10">
            {isLoading ? (
              <div className="text-center text-muted-foreground py-20">Naglo-load…</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-display text-2xl text-foreground">Walang nahanap na akda</p>
                <p className="text-muted-foreground mt-2">Subukan ang ibang salita o kategorya.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((w) => (
                  <WorkCard key={w.id} work={w} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function CategoryChip({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-sm font-ui font-medium border transition-all ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card text-foreground border-border hover:border-accent hover:text-accent"
      }`}
    >
      {children}
    </button>
  );
}

function WorkCard({ work }: { work: any }) {
  return (
    <Card className="group overflow-hidden bg-card border-border/70 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-book)] transition-all duration-300 hover:-translate-y-1">
      <div className="aspect-[4/3] overflow-hidden bg-secondary">
        {work.cover_image ? (
          <img src={work.cover_image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="h-full w-full flex items-center justify-center"><BookOpen className="h-10 w-10 text-muted-foreground" /></div>
        )}
      </div>
      <CardContent className="p-6">
        <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 font-ui">
          {CATEGORY_LABELS[work.category] ?? work.category}
        </Badge>
        <h3 className="mt-3 font-display text-xl font-bold text-foreground leading-snug">{work.title}</h3>
        <p className="mt-1 font-serif italic text-sm text-muted-foreground">ni {work.author}</p>
        {work.description && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-3 leading-relaxed">{work.description}</p>
        )}
        <Button asChild variant="ghost" className="mt-4 px-0 text-accent hover:text-accent hover:bg-transparent font-ui">
          <Link to="/aklatan/$workId" params={{ workId: work.id }}>
            Basahin <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
