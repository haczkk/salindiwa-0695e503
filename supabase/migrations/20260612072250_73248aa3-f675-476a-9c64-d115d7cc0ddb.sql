DROP POLICY IF EXISTS "Authenticated create works" ON public.literary_works;

CREATE POLICY "Authenticated create works"
ON public.literary_works
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = created_by
  AND hidden = false
  AND status IN ('pending'::work_status, 'approved'::work_status)
);