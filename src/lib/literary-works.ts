import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type WorkCategory = Database["public"]["Enums"]["work_category"];

export type TranslationDecisionInput = {
  original_text: string;
  translated_text: string;
  explanation: string;
};

export type LiteraryWorkInput = {
  title: string;
  author: string;
  category: WorkCategory;
  description: string;
  english_content: string;
  filipino_content: string;
  decisions: TranslationDecisionInput[];
};

function formatSupabaseError(error: { message: string; details?: string; hint?: string; code?: string }) {
  console.error("[LiteraryWorks] Supabase error:", error);
  const parts = [error.message];
  if (error.details) parts.push(error.details);
  if (error.hint) parts.push(error.hint);
  return parts.join(" — ");
}

export async function createLiteraryWork(userId: string, input: LiteraryWorkInput) {
  console.info("[LiteraryWorks] Creating work for user:", userId);

  const { data: work, error } = await supabase
    .from("literary_works")
    .insert({
      title: input.title.trim(),
      author: input.author.trim(),
      category: input.category,
      description: input.description.trim(),
      english_content: input.english_content.trim(),
      filipino_content: input.filipino_content.trim(),
      created_by: userId,
      status: "approved",
    })
    .select()
    .single();

  if (error) throw new Error(formatSupabaseError(error));

  if (input.decisions.length > 0) {
    const { error: decError } = await supabase.from("translation_decisions").insert(
      input.decisions.map((d, i) => ({
        work_id: work.id,
        original_text: d.original_text.trim(),
        translated_text: d.translated_text.trim(),
        explanation: d.explanation.trim(),
        position: i,
      })),
    );

    if (decError) {
      await supabase.from("literary_works").delete().eq("id", work.id);
      throw new Error(formatSupabaseError(decError));
    }
  }

  return work;
}

export async function deleteLiteraryWork(workId: string) {
  const { error } = await supabase.from("literary_works").delete().eq("id", workId);
  if (error) throw error;
}

export async function fetchLiteraryWork(workId: string) {
  const [workRes, decRes] = await Promise.all([
    supabase.from("literary_works").select("*").eq("id", workId).maybeSingle(),
    supabase.from("translation_decisions").select("*").eq("work_id", workId).order("position"),
  ]);

  if (workRes.error) throw workRes.error;
  if (decRes.error) throw decRes.error;

  return { work: workRes.data, decisions: decRes.data ?? [] };
}
