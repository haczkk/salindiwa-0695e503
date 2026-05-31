import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Clock, CheckCircle2, XCircle, LogOut } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORY_LABELS } from "@/lib/categories";
import { toast } from "sonner";
import { FadeIn } from "@/components/site/FadeIn";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — SalinDiwa" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/auth/login" });
    }
  }, [user, loading, navigate]);

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) {
        console.error("[Dashboard] Profile fetch failed:", error);
        throw error;
      }
      return data;
    },
  });

  const { data: works } = useQuery({
    queryKey: ["my-works", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("literary_works")
        .select("*")
        .eq("created_by", user!.id)
        .order("created_at", { ascending: false });
      if (error) {
        console.error("[Dashboard] Works fetch failed:", error);
        throw error;
      }
      return data ?? [];
    },
  });

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("[Dashboard] Logout failed:", error);
      toast.error(error.message);
      return;
    }
    toast.success("Matagumpay na umalis sa sistema");
    navigate({ to: "/" });
  };

  const handleCreateClick = () => {
    try {
      navigate({ to: "/dashboard/create" });
    } catch (err) {
      console.error("[Dashboard] Navigation to create page failed:", err);
      toast.error("Hindi mabuksan ang pahina ng paglikha. Subukan muli.");
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-muted-foreground">Naglo-load…</div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 sm:px-6 py-12">
        <FadeIn className="flex items-start justify-between gap-4 flex-wrap mb-8">
          <div>
            <p className="font-ui text-xs uppercase tracking-[0.3em] text-accent">Dashboard</p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold text-foreground">
              Maligayang pagbabalik{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.
            </h1>
            <p className="mt-2 text-muted-foreground">@{profile?.username ?? "…"}</p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="font-ui">
            <LogOut className="mr-1 h-4 w-4" /> Umalis sa sistema
          </Button>
        </FadeIn>

        <FadeIn delay={0.1}>
        <Card className="border-border bg-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold">Aking mga Akda</h2>
              <CreateWorkButton onClick={handleCreateClick} />
            </div>
            {!works || works.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">Wala ka pang naisusumiteng akda.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Pindutin ang "+ Magdagdag" sa itaas upang magsimulang mag-ambag ng akda.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {works.map((w) => (
                  <Link
                    key={w.id}
                    to="/aklatan/$workId"
                    params={{ workId: w.id }}
                    className="flex items-center justify-between p-4 rounded-md border border-border bg-background hover:border-accent transition-colors"
                  >
                    <div>
                      <p className="font-display text-lg font-semibold text-foreground">{w.title}</p>
                      <p className="text-sm text-muted-foreground font-serif italic">
                        {CATEGORY_LABELS[w.category]} · ni {w.author}
                      </p>
                    </div>
                    <StatusBadge status={w.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        </FadeIn>
      </main>
      <Footer />
    </div>
  );
}

function CreateWorkButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      type="button"
      onClick={onClick}
      className="bg-accent text-accent-foreground hover:bg-accent/90 font-ui"
    >
      + Magdagdag
    </Button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; Icon: React.ElementType }> = {
    approved: {
      label: "Naaprubahan",
      cls: "bg-emerald-100 text-emerald-800 border-emerald-200",
      Icon: CheckCircle2,
    },
    pending: {
      label: "Nakabinbin",
      cls: "bg-amber-100 text-amber-800 border-amber-200",
      Icon: Clock,
    },
    rejected: {
      label: "Tinanggihan",
      cls: "bg-rose-100 text-rose-800 border-rose-200",
      Icon: XCircle,
    },
  };
  const s = map[status] ?? map.pending;
  return (
    <Badge variant="outline" className={`${s.cls} font-ui gap-1`}>
      <s.Icon className="h-3 w-3" /> {s.label}
    </Badge>
  );
}
