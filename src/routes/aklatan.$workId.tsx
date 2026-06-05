import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, BookOpen, EyeOff, Eye, Languages, ScrollText, ShieldCheck, Trash2 } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import { useAuth } from "@/lib/auth";
import { CATEGORY_LABELS } from "@/lib/categories";
import { deleteLiteraryWork, fetchLiteraryWork } from "@/lib/literary-works";
import { hideLiteraryWork, logModerationAction, unhideLiteraryWork, useIsOwner } from "@/lib/owner";
import { toast } from "sonner";
import { FadeIn } from "@/components/site/FadeIn";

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
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [lang, setLang] = useState<"en" | "fil">("fil");
  const [deleting, setDeleting] = useState(false);
  const [hiding, setHiding] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [hideReason, setHideReason] = useState("");
  const isOwner = useIsOwner();

  const { data, isLoading } = useQuery({
    queryKey: ["work", workId],
    queryFn: async () => {
      const result = await fetchLiteraryWork(workId);
      if (!result.work) throw notFound();
      return result;
    },
  });

  const isAuthor = !!user && !!data?.work && data.work.created_by === user.id;

  const handleDelete = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const title = data?.work?.title ?? "";
      await deleteLiteraryWork(workId);
      await logModerationAction({
        workId,
        workTitle: title,
        action: "delete",
        reason: deleteReason.trim() || null,
        actedBy: user.id,
      });
      await queryClient.invalidateQueries({ queryKey: ["my-works"] });
      await queryClient.invalidateQueries({ queryKey: ["works", "approved"] });
      toast.success("Permanenteng natanggal ang akda");
      navigate({ to: "/aklatan" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi natanggal ang akda");
    } finally {
      setDeleting(false);
    }
  };

  const handleHideToggle = async () => {
    if (!user || !data?.work) return;
    setHiding(true);
    try {
      const willHide = !data.work.hidden;
      if (willHide) {
        if (!hideReason.trim()) {
          toast.error("Magbigay ng dahilan ng pagtatago.");
          setHiding(false);
          return;
        }
        await hideLiteraryWork(workId, hideReason.trim());
        await logModerationAction({
          workId,
          workTitle: data.work.title,
          action: "hide",
          reason: hideReason.trim(),
          actedBy: user.id,
        });
        toast.success("Itinago ang akda sa publiko");
      } else {
        await unhideLiteraryWork(workId);
        await logModerationAction({
          workId,
          workTitle: data.work.title,
          action: "unhide",
          reason: null,
          actedBy: user.id,
        });
        toast.success("Muling nakikita ang akda");
      }
      await queryClient.invalidateQueries({ queryKey: ["work", workId] });
      await queryClient.invalidateQueries({ queryKey: ["works", "approved"] });
      setHideReason("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "May problema sa pag-update");
    } finally {
      setHiding(false);
    }
  };

  const work = data?.work ?? null;
  const backLink = isAuthor && work?.status !== "approved" ? "/dashboard" : "/aklatan";
  const backLabel = isAuthor && work?.status !== "approved" ? "Dashboard" : "Aklatan";

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />
      <main className="flex-1">
        {isLoading || !data || !work ? (
          <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Naglo-load…</div>
        ) : (
          <>
            <FadeIn as="section" className="panel-parchment border-b border-accent/15">
              <div className="container mx-auto px-4 sm:px-6 py-12 md:py-16">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
                  <Button asChild variant="ghost" size="sm" className="-ml-3 font-ui">
                    <Link to={backLink}><ArrowLeft className="mr-1 h-4 w-4" /> {backLabel}</Link>
                  </Button>
                  {isOwner && (
                    <div className="flex gap-2 flex-wrap">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="font-ui border-accent/50" disabled={hiding}>
                            {work.hidden ? (<><Eye className="mr-1 h-4 w-4" /> I-unhide</>) : (<><EyeOff className="mr-1 h-4 w-4" /> Itago</>)}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>{work.hidden ? "Ipakitang muli ang akda?" : "Itago ang akda mula sa publiko?"}</AlertDialogTitle>
                            <AlertDialogDescription>
                              {work.hidden
                                ? "Muli itong makikita sa Aklatan."
                                : "Hindi ito makikita ng mga regular na bumibisita habang nakatago."}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          {!work.hidden && (
                            <div className="space-y-2">
                              <Label htmlFor="hide-reason" className="font-ui text-xs uppercase tracking-wider">Dahilan ng pagtatago</Label>
                              <Textarea id="hide-reason" value={hideReason} onChange={(e) => setHideReason(e.target.value)} placeholder="Hal. nilalabag ang patakaran…" maxLength={500} />
                            </div>
                          )}
                          <AlertDialogFooter>
                            <AlertDialogCancel className="font-ui">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={(e) => { e.preventDefault(); void handleHideToggle(); }}
                              disabled={hiding}
                              className="font-ui"
                            >
                              {hiding ? "Sinusulat…" : work.hidden ? "I-unhide" : "Itago"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="font-ui" disabled={deleting}>
                            <Trash2 className="mr-1 h-4 w-4" /> Burahin
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Permanenteng burahin ang akdang ito?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Hindi na maibabalik ang akda at lahat ng desisyon sa pagsasalin.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="space-y-2">
                            <Label htmlFor="del-reason" className="font-ui text-xs uppercase tracking-wider">Dahilan ng pagbura (opsyonal)</Label>
                            <Textarea id="del-reason" value={deleteReason} onChange={(e) => setDeleteReason(e.target.value)} placeholder="Itala para sa moderation log…" maxLength={500} />
                          </div>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="font-ui">Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={(e) => { e.preventDefault(); void handleDelete(); }}
                              disabled={deleting}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-ui"
                            >
                              {deleting ? "Binubura…" : "Burahin"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </div>
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-accent/50 text-accent bg-accent/5 font-ui">
                      {CATEGORY_LABELS[work.category] ?? work.category}
                    </Badge>
                    {isOwner && (
                      <Badge variant="outline" className="bg-accent/10 text-accent border-accent/40 font-ui gap-1">
                        <ShieldCheck className="h-3 w-3" /> Owner
                      </Badge>
                    )}
                    {work.hidden && (
                      <Badge variant="outline" className="bg-zinc-100 text-zinc-800 border-zinc-300 font-ui gap-1">
                        <EyeOff className="h-3 w-3" /> Nakatago
                      </Badge>
                    )}
                    {isAuthor && work.status === "pending" && (
                      <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200 font-ui">
                        Nakabinbin — naghihintay ng pag-apruba
                      </Badge>
                    )}
                    {isAuthor && work.status === "rejected" && (
                      <Badge variant="outline" className="bg-rose-100 text-rose-800 border-rose-200 font-ui">
                        Tinanggihan
                      </Badge>
                    )}
                  </div>
                  <h1 className="mt-4 font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                    {work.title}
                  </h1>
                  <p className="mt-3 font-serif italic text-xl text-muted-foreground">ni {work.author}</p>
                  {work.description && (
                    <p className="mt-4 font-body text-muted-foreground max-w-2xl">{work.description}</p>
                  )}
                  <p className="mt-3 text-xs font-ui uppercase tracking-wider text-muted-foreground">
                    Idinagdag noong {new Date(work.created_at).toLocaleDateString("fil-PH", { year: "numeric", month: "long", day: "numeric" })}
                  </p>
                </div>
              </div>
            </FadeIn>

            <FadeIn as="section" delay={0.12} className="container mx-auto px-4 sm:px-6 py-12">
              <div className="flex items-center justify-between gap-4 flex-wrap mb-8">
                <div className="flex items-center gap-2 text-foreground">
                  <BookOpen className="h-5 w-5 text-accent" />
                  <h2 className="font-display text-2xl font-bold">Bersyon na Binabasa</h2>
                </div>
                <LanguageToggle value={lang} onChange={setLang} />
              </div>

              <article
                key={lang}
                className="prose-literary max-w-3xl mx-auto glass-card rounded-xl p-8 md:p-12 animate-fade-in"
              >
                <p className="text-xs font-ui uppercase tracking-[0.3em] text-accent mb-6">
                  ✦ {lang === "en" ? "English Version" : "Bersyong Filipino"} ✦
                </p>
                <div className="whitespace-pre-wrap font-prose text-foreground/92 text-lg leading-[1.95]">
                  {lang === "en" ? work.english_content : work.filipino_content}
                </div>
              </article>
            </FadeIn>

            <FadeIn as="section" delay={0.2} className="container mx-auto px-4 sm:px-6 pb-20">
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
                        className="glass-card rounded-xl px-5"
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
            </FadeIn>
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
