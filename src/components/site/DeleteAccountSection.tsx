import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { deleteOwnAccount } from "@/lib/users.functions";
import { toast } from "sonner";

export function DeleteAccountSection() {
  const navigate = useNavigate();
  const deleteFn = useServerFn(deleteOwnAccount);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");

  const mutation = useMutation({
    mutationFn: () => deleteFn({ data: { confirm: "DELETE" } }),
    onSuccess: async () => {
      toast.success("Permanenteng tanggal na ang iyong account.");
      await supabase.auth.signOut();
      navigate({ to: "/" });
    },
    onError: (e: any) => toast.error(e?.message ?? "Hindi natanggal ang account."),
  });

  return (
    <>
      <Card className="rounded-xl border-rose-300/60 bg-rose-50/40 dark:bg-rose-950/10">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-display text-xl font-bold text-rose-700">Mapanganib na Sona</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-prose">
                Permanenteng tatanggalin ang iyong account. Ang mga akdang naiambag mo ay <strong>mananatili sa Aklatan</strong>
                — ipapakita ang may-akda bilang <em>"Dating Manunulat"</em>.
              </p>
              <Button
                variant="outline"
                onClick={() => { setStep(1); setConfirmText(""); setOpen(true); }}
                className="mt-4 text-rose-600 border-rose-400 hover:bg-rose-100 hover:text-rose-700"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Tanggalin ang Aking Account
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setStep(1); setConfirmText(""); } }}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-rose-700">
              {step === 1 ? "Sigurado ka ba?" : "Huling kumpirmasyon"}
            </DialogTitle>
            <DialogDescription>
              {step === 1 ? (
                <>Permanenteng tatanggalin ang iyong account. <strong>Hindi ito mababawi.</strong> Ang iyong mga akda ay mananatili sa Aklatan.</>
              ) : (
                <>I-type ang <code className="font-mono">DELETE</code> upang kumpirmahin.</>
              )}
            </DialogDescription>
          </DialogHeader>
          {step === 2 && (
            <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="I-type ang DELETE" className="font-mono" />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOpen(false); setStep(1); setConfirmText(""); }}>Kanselahin</Button>
            {step === 1 ? (
              <Button variant="destructive" onClick={() => setStep(2)}>Magpatuloy</Button>
            ) : (
              <Button
                variant="destructive"
                disabled={confirmText !== "DELETE" || mutation.isPending}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending ? "Tinatanggal…" : "Tanggalin nang Permanente"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
