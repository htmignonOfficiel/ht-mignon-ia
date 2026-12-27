# HT Mignon AI — Social Manager backend

This folder contains the backend foundation for the GitHub Pages application.

## Added to GitHub
- Initial database schema: `backend/migrations/001_social_manager.sql`.
- Client-write hardening: `backend/migrations/002_lock_down_client_writes.sql`.
- Public table privilege hardening: `backend/migrations/003_tighten_public_table_grants.sql` (applied to Supabase; anon privileges and client TRUNCATE revoked).
- Authenticated owner approval Edge Function: `supabase/functions/owner-approve/index.ts`.
- Function JWT verification: `supabase/config.toml`.

## Important current status
These files are committed to GitHub, but they are **not yet applied or deployed** in the Supabase project. No social post can be published by HT Mignon AI at this stage.

## Next activation steps
1. In the Supabase project, open **SQL Editor** and run migration 001, then migration 002.
2. In Supabase **Project Settings → Edge Functions → Secrets**, configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. The service role key must remain secret and must never be placed in the website or sent in chat.
3. Deploy the function folder `supabase/functions/owner-approve` using the Supabase CLI or the supported GitHub integration.
4. Configure the signed-in owner authentication in the app before calling this function.
5. Test approval with a draft account and verify the approval history and audit log.

## What the function enforces
- Requires a valid signed-in Supabase user.
- Confirms that the user owns the workspace containing the draft.
- Requires the exact current content version.
- Rejects stale or already-finalized drafts.
- Writes an approval decision and audit event.

## Still to build
Draft creation/edit endpoints, OAuth connection and callbacks, encrypted provider token storage, scheduling, publishing workers, notifications and platform-specific integrations. Each platform must be connected through its official OAuth/API or an approved provider. Availability and plan limits vary.

## Owner approval policy
Only the exact approved content version and selected networks may be published. DMs, comments, follows, deletions, paid promotion and spending remain disabled unless separately authorized. Never ask for social passwords.
