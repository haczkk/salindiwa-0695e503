DROP POLICY IF EXISTS "Approved works viewable" ON public.literary_works;
DROP POLICY IF EXISTS "View decisions for accessible works" ON public.translation_decisions;

REVOKE EXECUTE ON FUNCTION public.is_owner(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM authenticated;

CREATE POLICY "Public approved works viewable"
ON public.literary_works
FOR SELECT
TO anon
USING (status = 'approved' AND hidden = false);

CREATE POLICY "Authenticated accessible works viewable"
ON public.literary_works
FOR SELECT
TO authenticated
USING (
  (status = 'approved' AND hidden = false)
  OR auth.uid() = created_by
  OR EXISTS (
    SELECT 1
    FROM public.app_config ac
    WHERE ac.id = 1
      AND ac.owner_user_id = auth.uid()
  )
);

CREATE POLICY "Public decisions for approved works"
ON public.translation_decisions
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.literary_works w
    WHERE w.id = translation_decisions.work_id
      AND w.status = 'approved'
      AND w.hidden = false
  )
);

CREATE POLICY "Authenticated decisions for accessible works"
ON public.translation_decisions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.literary_works w
    WHERE w.id = translation_decisions.work_id
      AND (
        (w.status = 'approved' AND w.hidden = false)
        OR w.created_by = auth.uid()
        OR EXISTS (
          SELECT 1
          FROM public.app_config ac
          WHERE ac.id = 1
            AND ac.owner_user_id = auth.uid()
        )
      )
  )
);