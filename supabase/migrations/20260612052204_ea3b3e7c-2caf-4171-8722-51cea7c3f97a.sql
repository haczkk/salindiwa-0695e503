GRANT EXECUTE ON FUNCTION public.is_owner(uuid) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.username_available(text) TO authenticated, anon;