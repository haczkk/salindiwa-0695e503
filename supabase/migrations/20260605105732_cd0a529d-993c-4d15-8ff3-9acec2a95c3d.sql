-- Owner-only moderation system

-- 1. Singleton owner config
CREATE TABLE IF NOT EXISTS public.app_config (
  id integer PRIMARY KEY DEFAULT 1,
  owner_user_id uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT app_config_singleton CHECK (id = 1)
);

GRANT SELECT ON public.app_config TO authenticated, anon;
GRANT ALL ON public.app_config TO service_role;

ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "app_config readable" ON public.app_config FOR SELECT TO public USING (true);

INSERT INTO public.app_config (id, owner_user_id) VALUES (1, NULL)
  ON CONFLICT (id) DO NOTHING;

-- 2. Security-definer owner check
CREATE OR REPLACE FUNCTION public.is_owner(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.app_config WHERE id = 1 AND owner_user_id = _user_id);
$$;

-- 3. Add hidden columns to literary_works
ALTER TABLE public.literary_works
  ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS hidden_reason text,
  ADD COLUMN IF NOT EXISTS hidden_at timestamptz;

-- 4. Moderation log
CREATE TABLE IF NOT EXISTS public.moderation_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id uuid,
  work_title text,
  action text NOT NULL,
  reason text,
  acted_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.moderation_log TO authenticated;
GRANT ALL ON public.moderation_log TO service_role;

ALTER TABLE public.moderation_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner views moderation log" ON public.moderation_log
  FOR SELECT TO authenticated USING (public.is_owner(auth.uid()));

CREATE POLICY "Owner inserts moderation log" ON public.moderation_log
  FOR INSERT TO authenticated WITH CHECK (public.is_owner(auth.uid()) AND acted_by = auth.uid());

-- 5. Replace RLS on literary_works — only owner can delete; hidden works hidden from non-owners
DROP POLICY IF EXISTS "Approved works viewable by all" ON public.literary_works;
DROP POLICY IF EXISTS "Authors delete own works" ON public.literary_works;
DROP POLICY IF EXISTS "Authors update own works" ON public.literary_works;

CREATE POLICY "Approved works viewable" ON public.literary_works
  FOR SELECT TO public
  USING (
    public.is_owner(auth.uid())
    OR (status = 'approved' AND hidden = false)
    OR auth.uid() = created_by
  );

CREATE POLICY "Authors update own non-moderated works" ON public.literary_works
  FOR UPDATE TO authenticated
  USING (auth.uid() = created_by OR public.is_owner(auth.uid()))
  WITH CHECK (auth.uid() = created_by OR public.is_owner(auth.uid()));

CREATE POLICY "Owner deletes works" ON public.literary_works
  FOR DELETE TO authenticated
  USING (public.is_owner(auth.uid()));