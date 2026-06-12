import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useIsOwner } from "@/lib/owner";

export const Route = createFileRoute("/moderation")({
  head: () => ({
    meta: [
      { title: "Moderation — SalinDiwa" },
      { name: "description", content: "Panel ng moderasyon para sa mga owner ng SalinDiwa — suriin ang mga moderation log at pamahalaan ang mga akdang pampanitikan." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Moderation — SalinDiwa" },
      { property: "og:description", content: "Owner moderation panel para sa pamamahala ng mga akdang pampanitikan sa SalinDiwa." },
      { property: "og:url", content: "https://salindiwa.lovable.app/moderation" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://salindiwa.lovable.app/moderation" }],
  }),
  component: ModerationPage,
});

function ModerationPage() {
  const { user, loading } = useAuth();
  const isOwner = useIsOwner();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth/login" });
  }, [user, loading, navigate]);

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ["moderation_log"],
    enabled: isOwner,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("moderation_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });


  if (loading) return <div className="min-h-dvh flex items-center justify-center text-muted-foreground">Naglo-load…</div>;

  if (!isOwner) {
    return (
      <div className="min-h-dvh flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-bold">Bawal ang pasukan</h1>
          <p className="text-muted-foreground mt-2">Para lamang sa may-ari ang moderation tools.</p>
          <Button asChild variant="ghost" className="mt-6 font-ui">
            <Link to="/"><ArrowLeft className="mr-1 h-4 w-4" /> Bumalik sa Home</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Owner Moderation
          </p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold">Moderation</h1>
          <p className="mt-2 text-muted-foreground">Pamahalaan ang mga akda at tingnan ang kasaysayan ng aksyon.</p>
        </div>


        <Card className="glass-card rounded-xl">
          <CardContent className="p-6">
            <h2 className="font-display text-2xl font-bold mb-4">Kasaysayan ng Moderation</h2>
            {logsLoading ? (
              <p className="text-muted-foreground">Naglo-load…</p>
            ) : !logs || logs.length === 0 ? (
              <p className="text-muted-foreground">Wala pang naitalang aksyon.</p>
            ) : (
              <div className="space-y-2">
                {logs.map((l) => (
                  <div key={l.id} className="p-3 rounded-md border border-border/60 bg-card/30 text-sm">
                    <div className="flex justify-between flex-wrap gap-2">
                      <span className="font-ui font-semibold uppercase tracking-wider text-xs text-accent">{l.action}</span>
                      <span className="text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString("fil-PH")}</span>
                    </div>
                    <p className="mt-1 font-display">{l.work_title || l.work_id}</p>
                    {l.reason && <p className="text-muted-foreground mt-1">"{l.reason}"</p>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
