import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertOwner(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("app_config")
    .select("owner_user_id")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error("Permission check failed");
  if (data?.owner_user_id !== userId) throw new Error("Forbidden: owner only");
}

export const ownerListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOwner(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: profiles, error: pErr }, { data: works, error: wErr }, authList] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
      supabaseAdmin.from("literary_works").select("created_by, status, hidden"),
      supabaseAdmin.auth.admin.listUsers({ perPage: 1000 }),
    ]);
    if (pErr) throw new Error(pErr.message);
    if (wErr) throw new Error(wErr.message);

    const counts = new Map<string, { total: number; published: number }>();
    for (const w of works ?? []) {
      if (!w.created_by) continue;
      const c = counts.get(w.created_by) ?? { total: 0, published: 0 };
      c.total += 1;
      if (w.status === "approved" && !w.hidden) c.published += 1;
      counts.set(w.created_by, c);
    }

    const lastSignIn = new Map<string, string | null>();
    for (const u of authList.data?.users ?? []) {
      lastSignIn.set(u.id, u.last_sign_in_at ?? null);
    }

    return (profiles ?? []).map((p: any) => ({
      ...p,
      works_count: counts.get(p.id)?.total ?? 0,
      published_count: counts.get(p.id)?.published ?? 0,
      last_sign_in_at: lastSignIn.get(p.id) ?? null,
    }));
  });

export const ownerGetUserDetail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string }) => d)
  .handler(async ({ context, data }) => {
    await assertOwner(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: profile }, { data: works }] = await Promise.all([
      supabaseAdmin.from("profiles").select("*").eq("id", data.userId).maybeSingle(),
      supabaseAdmin
        .from("literary_works")
        .select("id, title, author, category, status, hidden, created_at")
        .eq("created_by", data.userId)
        .order("created_at", { ascending: false }),
    ]);
    return { profile, works: works ?? [] };
  });

export const ownerDeleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; confirm: string }) => d)
  .handler(async ({ context, data }) => {
    await assertOwner(context.supabase, context.userId);
    if (data.userId === context.userId) {
      throw new Error("Hindi maaaring tanggalin ang owner account.");
    }
    if (data.confirm !== "DELETE") {
      throw new Error("Kulang ang kumpirmasyon.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteOwnAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { confirm: string }) => d)
  .handler(async ({ context, data }) => {
    if (data.confirm !== "DELETE") {
      throw new Error("Kulang ang kumpirmasyon.");
    }
    const { data: config, error: ownerError } = await context.supabase
      .from("app_config")
      .select("owner_user_id")
      .eq("id", 1)
      .maybeSingle();
    if (ownerError) throw new Error("Permission check failed");
    if (config?.owner_user_id === context.userId) {
      throw new Error("Hindi maaaring tanggalin ang owner account.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
