DROP POLICY IF EXISTS "Authenticated create works" ON public.literary_works;
DROP POLICY IF EXISTS "Authors update own work content" ON public.literary_works;
DROP POLICY IF EXISTS "Owner updates any work" ON public.literary_works;
DROP POLICY IF EXISTS "Owner deletes works" ON public.literary_works;
DROP POLICY IF EXISTS "Owner views moderation log" ON public.moderation_log;
DROP POLICY IF EXISTS "Owner inserts moderation log" ON public.moderation_log;
DROP POLICY IF EXISTS "Profiles viewable by self or owner" ON public.profiles;
DROP POLICY IF EXISTS "Authors manage decisions" ON public.translation_decisions;
DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users view own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins manage team" ON public.team_members;

REVOKE EXECUTE ON FUNCTION public.is_owner(uuid) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.username_available(text) FROM anon, authenticated;

CREATE POLICY "Authenticated create works"
ON public.literary_works
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by
  AND (
    (status = 'pending' AND hidden = false)
    OR EXISTS (
      SELECT 1
      FROM public.app_config ac
      WHERE ac.id = 1
        AND ac.owner_user_id = auth.uid()
    )
  )
);

CREATE POLICY "Authors update own work content"
ON public.literary_works
FOR UPDATE
TO authenticated
USING (
  auth.uid() = created_by
  AND NOT EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  auth.uid() = created_by
  AND status = (
    SELECT w.status
    FROM public.literary_works w
    WHERE w.id = literary_works.id
  )
  AND hidden = (
    SELECT w.hidden
    FROM public.literary_works w
    WHERE w.id = literary_works.id
  )
);

CREATE POLICY "Owner updates any work"
ON public.literary_works
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Owner deletes works"
ON public.literary_works
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Owner views moderation log"
ON public.moderation_log
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Owner inserts moderation log"
ON public.moderation_log
FOR INSERT
TO authenticated
WITH CHECK (
  acted_by = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Profiles viewable by self or owner"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = id
  OR EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Authors manage decisions"
ON public.translation_decisions
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.literary_works w
    WHERE w.id = translation_decisions.work_id
      AND w.created_by = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.literary_works w
    WHERE w.id = translation_decisions.work_id
      AND w.created_by = auth.uid()
  )
);

CREATE POLICY "Users view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Owner manages roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Owner manages team"
ON public.team_members
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);