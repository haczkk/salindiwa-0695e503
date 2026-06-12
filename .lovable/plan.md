The work detail page is still failing because the database access policies call helper functions that the browser-facing roles are not allowed to execute. The page keeps loading because the work/detail queries receive permission errors instead of data.

Plan:

1. Add a small database migration to grant safe execution access for the existing helper functions used inside public read policies:
   - `is_owner(uuid)` for public/authenticated reads of literary works.
   - `has_role(uuid, app_role)` for translation decision policies that still reference role checks.

2. Update the `translation_decisions` read policy so the owner can open all relevant work details consistently, matching the current owner moderation model.
   - Public visitors can still view decisions for approved works.
   - Authors can view decisions for their own works.
   - The owner can view decisions for moderated/hidden works.

3. Verify after migration that:
   - `/aklatan` still shows approved visible works publicly.
   - Opening an approved literary work loads the detail page instead of staying on `Naglo-load…`.
   - Owner/admin can open works from Aklatan and moderation/admin views.