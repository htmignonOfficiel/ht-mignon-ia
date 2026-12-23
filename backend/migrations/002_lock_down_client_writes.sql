-- HT Mignon AI — close client-side approval escalation paths.
-- Apply AFTER 001_social_manager.sql.
-- Draft edits and approval decisions must go through authenticated Edge Functions.
drop policy if exists "workspace owners update drafts" on public.social_drafts;
drop policy if exists "owners record approval decisions" on public.social_approvals;

-- Prevent clients from changing ownership or approval state through direct inserts.
drop policy if exists "workspace owners create drafts" on public.social_drafts;
create policy "workspace owners create draft records" on public.social_drafts
 for insert to authenticated
 with check (
   created_by = auth.uid()
   and status = 'draft'
   and approved_by is null
   and approved_at is null
   and approval_version = 1
   and exists (
     select 1 from public.social_workspaces w
     where w.id = workspace_id and w.owner_id = auth.uid()
   )
 );

-- Only server-side functions using the service role may write approval history,
-- update existing drafts, schedule, or mark posts published.
-- Keep owner read policies from migration 001.
