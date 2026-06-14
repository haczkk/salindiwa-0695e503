import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck, ArrowLeft, Search, Trash2, BookOpen, ArrowUpDown } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth";
import { useIsOwner } from "@/lib/owner";
import { ownerListUsers, ownerGetUserDetail, ownerDeleteUser } from "@/lib/users.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/owner/users")({
  head: () => ({
    meta: [
      { title: "Pamamahala ng Gumagamit — SalinDiwa" },
      { name: "description", content: "Panel ng may-ari para sa pamamahala ng mga account ng gumagamit ng SalinDiwa, pagsuri ng aktibidad, at pagtanggal ng mga account kung kinakailangan." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Pamamahala ng Gumagamit — SalinDiwa" },
      { property: "og:description", content: "Panel ng may-ari para sa pamamahala ng mga account ng gumagamit ng SalinDiwa." },
      { property: "og:url", content: "https://salindiwa.lovable.app/owner/users" },
    ],
    links: [{ rel: "canonical", href: "https://salindiwa.lovable.app/owner/users" }],
  }),
  component: OwnerUsersPage,
});

type SortKey = "created_at" | "username" | "works_count";

function OwnerUsersPage() {
  const { user, loading } = useAuth();
  const isOwner = useIsOwner();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const listFn = useServerFn(ownerListUsers);
  const detailFn = useServerFn(ownerGetUserDetail);
  const deleteFn = useServerFn(ownerDeleteUser);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("created_at");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [confirmStep, setConfirmStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");

  const PAGE_SIZE = 15;

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth/login" });
  }, [loading, user, navigate]);

  const { data: users, isLoading } = useQuery({
    queryKey: ["owner", "users"],
    enabled: isOwner,
    queryFn: () => listFn(),
  });

  const { data: detail } = useQuery({
    queryKey: ["owner", "user-detail", selectedId],
    enabled: !!selectedId && isOwner,
    queryFn: () => detailFn({ data: { userId: selectedId! } }),
  });

  const deleteMutation = useMutation({
    mutationFn: (vars: { userId: string }) =>
      deleteFn({ data: { userId: vars.userId, confirm: "DELETE" } }),
    onSuccess: () => {
      toast.success("Tanggal na ang account. Pinapanatili ang mga akda.");
      queryClient.invalidateQueries({ queryKey: ["owner", "users"] });
      queryClient.invalidateQueries({ queryKey: ["works", "approved"] });
      setDeleteTarget(null);
      setConfirmStep(1);
      setConfirmText("");
      if (selectedId === deleteTarget?.id) setSelectedId(null);
    },
    onError: (e: any) => toast.error(e?.message ?? "Hindi natanggal ang account."),
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let arr = (users ?? []).filter((u: any) => {
      if (!q) return true;
      return [u.username, u.full_name, u.email].some((v: string) => v?.toLowerCase().includes(q));
    });
    arr = arr.sort((a: any, b: any) => {
      const av = a[sortKey]; const bv = b[sortKey];
      const cmp = (av ?? "") < (bv ?? "") ? -1 : (av ?? "") > (bv ?? "") ? 1 : 0;
      return sortDesc ? -cmp : cmp;
    });
    return arr;
  }, [users, query, sortKey, sortDesc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  useEffect(() => { setPage(0); }, [query, sortKey, sortDesc]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDesc((d) => !d);
    else { setSortKey(k); setSortDesc(true); }
  };

  if (loading) return <div className="min-h-dvh flex items-center justify-center text-muted-foreground">Naglo-load…</div>;

  if (!isOwner) {
    return (
      <div className="min-h-dvh flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-3xl font-bold">Bawal ang pasukan</h1>
          <p className="text-muted-foreground mt-2">Para lamang sa may-ari ang pahinang ito.</p>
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
            <ShieldCheck className="h-4 w-4" /> Owner • Pamamahala ng Gumagamit
          </p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold">Mga Account</h1>
          <p className="mt-2 text-muted-foreground">Tingnan, hanapin, at pamahalaan ang mga rehistradong account.</p>
        </div>

        <Card className="glass-card rounded-xl">
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Maghanap sa username, pangalan o email…"
                  className="pl-9 h-11 bg-card border-border"
                />
              </div>
              <div className="text-sm text-muted-foreground font-ui">
                {filtered.length} {filtered.length === 1 ? "account" : "accounts"}
              </div>
            </div>

            <div className="rounded-md border border-border/60 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableHead label="Username" active={sortKey==="username"} desc={sortDesc} onClick={() => toggleSort("username")} />
                    <TableHead>Pangalan</TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <SortableHead label="Ginawa" active={sortKey==="created_at"} desc={sortDesc} onClick={() => toggleSort("created_at")} className="hidden lg:table-cell" />
                    <SortableHead label="Akda" active={sortKey==="works_count"} desc={sortDesc} onClick={() => toggleSort("works_count")} />
                    <TableHead>Katayuan</TableHead>
                    <TableHead className="w-[1%] text-right">Aksyon</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">Naglo-load…</TableCell></TableRow>
                  ) : paged.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-10">Walang nahanap na account.</TableCell></TableRow>
                  ) : paged.map((u: any) => {
                    const isOwnerRow = user?.id !== u.id ? false : true;
                    return (
                      <TableRow key={u.id} className="cursor-pointer" onClick={() => setSelectedId(u.id)}>
                        <TableCell className="font-ui font-medium">@{u.username}</TableCell>
                        <TableCell className="font-serif">{u.full_name}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{u.email}</TableCell>
                        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                          {new Date(u.created_at).toLocaleDateString("fil-PH")}
                        </TableCell>
                        <TableCell>
                          <span className="font-ui text-sm">{u.published_count}<span className="text-muted-foreground">/{u.works_count}</span></span>
                        </TableCell>
                        <TableCell>
                          {isOwnerRow ? (
                            <Badge variant="outline" className="border-accent/60 text-accent">Owner</Badge>
                          ) : (
                            <Badge variant="outline">Aktibo</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost" size="sm"
                            disabled={isOwnerRow}
                            aria-label={`Tanggalin ang account ni @${u.username}`}
                            onClick={() => { setDeleteTarget({ id: u.id, label: `@${u.username}` }); setConfirmStep(1); setConfirmText(""); }}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="flex justify-between items-center text-sm font-ui">
                <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Nakaraan</Button>
                <span className="text-muted-foreground">Pahina {page + 1} ng {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>Susunod</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* User detail dialog */}
      <Dialog open={!!selectedId} onOpenChange={(o) => !o && setSelectedId(null)}>
        <DialogContent className="max-w-2xl glass-card">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {detail?.profile?.full_name ?? "Detalye ng Account"}
            </DialogTitle>
            <DialogDescription>
              @{detail?.profile?.username} · {detail?.profile?.email}
            </DialogDescription>
          </DialogHeader>
          {detail?.profile && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground font-ui text-xs uppercase tracking-wider">Petsa ng Paggawa</p>
                  <p className="font-serif">{new Date(detail.profile.created_at).toLocaleString("fil-PH")}</p>
                </div>
                <div>
                  <p className="text-muted-foreground font-ui text-xs uppercase tracking-wider">Kabuuang Akda</p>
                  <p className="font-serif">{detail.works.length}</p>
                </div>
              </div>

              <div>
                <p className="font-ui text-xs uppercase tracking-wider text-accent mb-2 flex items-center gap-2">
                  <BookOpen className="h-3 w-3" /> Mga Akda
                </p>
                {detail.works.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Wala pang naisusumiteng akda.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {detail.works.map((w: any) => (
                      <Link
                        key={w.id}
                        to="/aklatan/$workId"
                        params={{ workId: w.id }}
                        className="block p-3 rounded-md border border-border/60 hover:border-accent/60 transition"
                        onClick={() => setSelectedId(null)}
                      >
                        <div className="flex justify-between gap-2">
                          <div>
                            <p className="font-display font-semibold">{w.title}</p>
                            <p className="text-xs font-serif italic text-muted-foreground">ni {w.author}</p>
                          </div>
                          {w.hidden && <Badge variant="outline">Nakatago</Badge>}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {detail.profile && user?.id !== detail.profile.id && (
                <div className="border-t border-border pt-4">
                  <Button
                    variant="outline"
                    className="text-rose-600 border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                    onClick={() => {
                      setDeleteTarget({ id: detail.profile!.id, label: `@${detail.profile!.username}` });
                      setConfirmStep(1);
                      setConfirmText("");
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Tanggalin ang Account
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Two-step delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) { setDeleteTarget(null); setConfirmStep(1); setConfirmText(""); } }}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-rose-700">
              {confirmStep === 1 ? "Tanggalin ang account?" : "Huling kumpirmasyon"}
            </DialogTitle>
            <DialogDescription>
              {confirmStep === 1 ? (
                <>Permanenteng tatanggalin ang <strong>{deleteTarget?.label}</strong>. Hindi na ito mababawi. Ang mga akda ay <strong>mananatili</strong> sa Aklatan.</>
              ) : (
                <>I-type ang <code className="font-mono">DELETE</code> upang kumpirmahin ang permanenteng pagtanggal ng <strong>{deleteTarget?.label}</strong>.</>
              )}
            </DialogDescription>
          </DialogHeader>

          {confirmStep === 2 && (
            <Input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="I-type ang DELETE"
              className="font-mono"
            />
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => { setDeleteTarget(null); setConfirmStep(1); setConfirmText(""); }}>
              Kanselahin
            </Button>
            {confirmStep === 1 ? (
              <Button variant="destructive" onClick={() => setConfirmStep(2)}>Magpatuloy</Button>
            ) : (
              <Button
                variant="destructive"
                disabled={confirmText !== "DELETE" || deleteMutation.isPending}
                onClick={() => deleteTarget && deleteMutation.mutate({ userId: deleteTarget.id })}
              >
                {deleteMutation.isPending ? "Tinatanggal…" : "Tanggalin nang Permanente"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}

function SortableHead({ label, active, desc, onClick, className }: { label: string; active: boolean; desc: boolean; onClick: () => void; className?: string }) {
  return (
    <TableHead className={className}>
      <button onClick={onClick} className={`inline-flex items-center gap-1 font-ui ${active ? "text-accent" : ""}`}>
        {label} <ArrowUpDown className={`h-3 w-3 ${active ? "opacity-100" : "opacity-40"}`} />
        {active && <span className="text-xs">{desc ? "↓" : "↑"}</span>}
      </button>
    </TableHead>
  );
}
