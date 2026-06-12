
-- 1. Profiles: restrict SELECT to authenticated, own profile or owner
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles viewable by self or owner"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_owner(auth.uid()));

-- Helper for anon signup username availability
CREATE OR REPLACE FUNCTION public.username_available(_username text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles WHERE username = _username);
$$;
REVOKE ALL ON FUNCTION public.username_available(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.username_available(text) TO anon, authenticated;

-- 2. app_config: restrict to authenticated
DROP POLICY IF EXISTS "app_config readable" ON public.app_config;
CREATE POLICY "app_config readable by authenticated"
  ON public.app_config FOR SELECT
  TO authenticated
  USING (true);

-- 3. literary_works INSERT: force status='pending' for non-owners
DROP POLICY IF EXISTS "Authenticated create works" ON public.literary_works;
CREATE POLICY "Authenticated create works"
  ON public.literary_works FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = created_by
    AND (public.is_owner(auth.uid()) OR (status = 'pending' AND hidden = false))
  );

-- Default status to pending
ALTER TABLE public.literary_works ALTER COLUMN status SET DEFAULT 'pending';

-- 4. literary_works UPDATE: prevent authors from changing status/hidden columns
DROP POLICY IF EXISTS "Authors update own non-moderated works" ON public.literary_works;
CREATE POLICY "Owner updates any work"
  ON public.literary_works FOR UPDATE
  TO authenticated
  USING (public.is_owner(auth.uid()))
  WITH CHECK (public.is_owner(auth.uid()));

CREATE POLICY "Authors update own work content"
  ON public.literary_works FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by AND NOT public.is_owner(auth.uid()))
  WITH CHECK (
    auth.uid() = created_by
    AND status = (SELECT status FROM public.literary_works w WHERE w.id = literary_works.id)
    AND hidden = (SELECT hidden FROM public.literary_works w WHERE w.id = literary_works.id)
  );

-- 5. Revoke public EXECUTE on internal SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_owner(uuid) FROM PUBLIC, anon;
-- keep is_owner executable to authenticated (server fn calls it via user client)
GRANT EXECUTE ON FUNCTION public.is_owner(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
