import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, ArrowLeft, Check, X } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { approveLiteraryWork, logModerationAction, rejectLiteraryWork, useIsOwner } from "@/lib/owner";
import { toast } from "sonner";

export const Route = createFileRoute("/moderation")({
  head: () => ({ meta: [{ title: "Moderation — SalinDiwa" }] }),
  component: ModerationPage,
});

function ModerationPage() {
  const { user, loading } = useAuth();
  const isOwner = useIsOwner();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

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

  const { data: pendingWorks } = useQuery({
    queryKey: ["literary_works", "pending"],
    enabled: isOwner,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("literary_works")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: hiddenWorks } = useQuery({
    queryKey: ["literary_works", "hidden"],
    enabled: isOwner,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("literary_works")
        .select("*")
        .eq("hidden", true)
        .order("hidden_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["literary_works", "pending"] }),
      queryClient.invalidateQueries({ queryKey: ["literary_works", "hidden"] }),
      queryClient.invalidateQueries({ queryKey: ["works", "approved"] }),
      queryClient.invalidateQueries({ queryKey: ["moderation_log"] }),
    ]);
  };

  const handleApprove = async (workId: string, title: string) => {
    if (!user) return;
    setBusyId(workId);
    try {
      await approveLiteraryWork(workId);
      await logModerationAction({ workId, workTitle: title, action: "approve", reason: null, actedBy: user.id });
      toast.success("Inaprubahan ang akda");
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi naaprubahan");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (workId: string, title: string) => {
    if (!user) return;
    if (!rejectReason.trim()) {
      toast.error("Magbigay ng dahilan ng pagtanggi.");
      return;
    }
    setBusyId(workId);
    try {
      await rejectLiteraryWork(workId, rejectReason.trim());
      await logModerationAction({ workId, workTitle: title, action: "reject", reason: rejectReason.trim(), actedBy: user.id });
      toast.success("Tinanggihan ang akda");
      setRejectReason("");
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi natanggihan");
    } finally {
      setBusyId(null);
    }
  };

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
            <h2 className="font-display text-2xl font-bold mb-4">Mga Nakabinbing Akda</h2>
            {!pendingWorks || pendingWorks.length === 0 ? (
              <p className="text-muted-foreground">Walang nakabinbing akda.</p>
            ) : (
              <div className="space-y-3">
                {pendingWorks.map((w) => (
                  <div key={w.id} className="p-4 rounded-md border border-border/70 bg-card/40">
                    <div className="flex justify-between items-start gap-3 flex-wrap">
                      <div className="min-w-0">
                        <Link to="/aklatan/$workId" params={{ workId: w.id }} className="block hover:text-accent">
                          <p className="font-display text-lg font-semibold">{w.title}</p>
                          <p className="text-sm text-muted-foreground font-serif italic">ni {w.author}</p>
                        </Link>
                        <p className="text-xs text-muted-foreground mt-1">
                          Isinumite noong {new Date(w.created_at).toLocaleDateString("fil-PH", { year: "numeric", month: "long", day: "numeric" })}
                        </p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(w.id, w.title)}
                          disabled={busyId === w.id}
                          className="font-ui bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <Check className="mr-1 h-4 w-4" /> Aprubahan
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="destructive" disabled={busyId === w.id} className="font-ui">
                              <X className="mr-1 h-4 w-4" /> Tanggihan
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Tanggihan ang akdang ito?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Magbigay ng dahilan upang malaman ng may-akda kung bakit hindi ito naaprubahan.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="space-y-2">
                              <Label htmlFor={`rej-${w.id}`} className="font-ui text-xs uppercase tracking-wider">Dahilan</Label>
                              <Textarea id={`rej-${w.id}`} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Ipaliwanag ang dahilan…" maxLength={500} />
                            </div>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="font-ui" onClick={() => setRejectReason("")}>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={(e) => { e.preventDefault(); void handleReject(w.id, w.title); }}
                                disabled={busyId === w.id}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-ui"
                              >
                                Tanggihan
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                    <Badge variant="outline" className="mt-3 bg-amber-100 text-amber-800 border-amber-200 font-ui">Nakabinbin</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card rounded-xl">
          <CardContent className="p-6">
            <h2 className="font-display text-2xl font-bold mb-4">Mga Nakatagong Akda</h2>
            {!hiddenWorks || hiddenWorks.length === 0 ? (
              <p className="text-muted-foreground">Walang nakatagong akda.</p>
            ) : (
              <div className="space-y-3">
                {hiddenWorks.map((w) => (
                  <Link
                    key={w.id}
                    to="/aklatan/$workId"
                    params={{ workId: w.id }}
                    className="block p-4 rounded-md border border-border/70 bg-card/40 hover:border-accent/60 transition"
                  >
                    <div className="flex justify-between items-start gap-3 flex-wrap">
                      <div>
                        <p className="font-display text-lg font-semibold">{w.title}</p>
                        <p className="text-sm text-muted-foreground font-serif italic">ni {w.author}</p>
                        {w.hidden_reason && <p className="text-sm mt-1 text-muted-foreground">Dahilan: {w.hidden_reason}</p>}
                      </div>
                      <Badge variant="outline">Nakatago</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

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
