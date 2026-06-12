import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

/**
 * Resolves the singleton owner user_id from public.app_config.
 * Enforced server-side via the `public.is_owner()` SECURITY DEFINER function
 * referenced from RLS policies — this hook only controls UI visibility.
 */
export function useIsOwner() {
  const { user } = useAuth();

  const { data: ownerId } = useQuery({
    queryKey: ["app_config", "owner_user_id"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_config")
        .select("owner_user_id")
        .eq("id", 1)
        .maybeSingle();
      if (error) throw error;
      return data?.owner_user_id ?? null;
    },
    staleTime: 5 * 60 * 1000,
  });

  return !!user && !!ownerId && user.id === ownerId;
}

export async function logModerationAction(params: {
  workId: string;
  workTitle: string;
  action: "delete" | "hide" | "unhide" | "approve" | "reject";
  reason: string | null;
  actedBy: string;
}) {
  const { error } = await supabase.from("moderation_log").insert({
    work_id: params.workId,
    work_title: params.workTitle,
    action: params.action,
    reason: params.reason,
    acted_by: params.actedBy,
  });
  if (error) console.warn("[Moderation] log insert failed:", error.message);
}

export async function hideLiteraryWork(workId: string, reason: string) {
  const { error } = await supabase
    .from("literary_works")
    .update({ hidden: true, hidden_reason: reason, hidden_at: new Date().toISOString() })
    .eq("id", workId);
  if (error) throw error;
}

export async function unhideLiteraryWork(workId: string) {
  const { error } = await supabase
    .from("literary_works")
    .update({ hidden: false, hidden_reason: null, hidden_at: null })
    .eq("id", workId);
  if (error) throw error;
}

export async function approveLiteraryWork(workId: string) {
  const { error } = await supabase
    .from("literary_works")
    .update({ status: "approved", hidden: false, hidden_reason: null, hidden_at: null })
    .eq("id", workId);
  if (error) throw error;
}

export async function rejectLiteraryWork(workId: string, reason: string) {
  const { error } = await supabase
    .from("literary_works")
    .update({ status: "rejected", hidden: true, hidden_reason: reason, hidden_at: new Date().toISOString() })
    .eq("id", workId);
  if (error) throw error;
}
