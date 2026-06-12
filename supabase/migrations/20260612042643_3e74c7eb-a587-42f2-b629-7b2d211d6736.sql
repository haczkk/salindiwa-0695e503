GRANT EXECUTE ON FUNCTION public.is_owner(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated;

DROP POLICY IF EXISTS "View decisions for approved works" ON public.translation_decisions;

CREATE POLICY "View decisions for accessible works"
ON public.translation_decisions
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1
    FROM public.literary_works w
    WHERE w.id = translation_decisions.work_id
      AND (
        (w.status = 'approved' AND w.hidden = false)
        OR w.created_by = auth.uid()
        OR public.is_owner(auth.uid())
        OR public.has_role(auth.uid(), 'admin')
      )
  )
);