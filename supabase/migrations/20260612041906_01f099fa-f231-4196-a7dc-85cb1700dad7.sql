GRANT SELECT ON public.literary_works TO anon;
GRANT SELECT ON public.translation_decisions TO anon;
GRANT SELECT ON public.team_members TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.literary_works TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.translation_decisions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moderation_log TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_config TO authenticated;

GRANT ALL ON public.literary_works TO service_role;
GRANT ALL ON public.translation_decisions TO service_role;
GRANT ALL ON public.profiles TO service_role;
GRANT ALL ON public.team_members TO service_role;
GRANT ALL ON public.user_roles TO service_role;
GRANT ALL ON public.moderation_log TO service_role;
GRANT ALL ON public.app_config TO service_role;