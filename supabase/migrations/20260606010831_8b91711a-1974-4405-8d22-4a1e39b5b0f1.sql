
-- Set the owner singleton to admin@example.com
INSERT INTO public.app_config (id, owner_user_id, updated_at)
VALUES (1, '70880655-2821-4c0d-a387-15e26086551d', now())
ON CONFLICT (id) DO UPDATE SET owner_user_id = EXCLUDED.owner_user_id, updated_at = now();

-- Ensure literary_works.created_by survives user deletion (already SET NULL — re-asserting idempotently)
ALTER TABLE public.literary_works DROP CONSTRAINT IF EXISTS literary_works_created_by_fkey;
ALTER TABLE public.literary_works
  ADD CONSTRAINT literary_works_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
