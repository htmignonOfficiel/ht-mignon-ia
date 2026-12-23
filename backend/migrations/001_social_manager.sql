-- HT Mignon AI Social Manager — initial secure data model
-- Apply in Supabase SQL Editor only after creating a Supabase project.
create extension if not exists pgcrypto;

create table if not exists public.social_workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'HT Mignon AI',
  created_at timestamptz not null default now()
);

create table if not exists public.social_drafts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.social_workspaces(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  title text not null,
  body text not null,
  media_urls text[] not null default '{}',
  target_networks text[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft','pending_approval','approved','rejected','scheduled','published','failed','cancelled')),
  scheduled_for timestamptz,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  approval_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.social_approvals (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.social_drafts(id) on delete cascade,
  owner_id uuid not null references auth.users(id),
  decision text not null check (decision in ('approved','rejected')),
  content_version integer not null,
  note text,
  decided_at timestamptz not null default now()
);

create table if not exists public.social_audit_log (
  id bigint generated always as identity primary key,
  workspace_id uuid references public.social_workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id),
  draft_id uuid references public.social_drafts(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.social_workspaces enable row level security;
alter table public.social_drafts enable row level security;
alter table public.social_approvals enable row level security;
alter table public.social_audit_log enable row level security;

create policy "owners read own workspaces" on public.social_workspaces
 for select to authenticated using (owner_id = auth.uid());
create policy "users create own workspaces" on public.social_workspaces
 for insert to authenticated with check (owner_id = auth.uid());
create policy "owners manage own workspaces" on public.social_workspaces
 for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "workspace members read drafts" on public.social_drafts
 for select to authenticated using (exists (
  select 1 from public.social_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
 ));
create policy "workspace owners create drafts" on public.social_drafts
 for insert to authenticated with check (created_by = auth.uid() and exists (
  select 1 from public.social_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
 ));
create policy "workspace owners update drafts" on public.social_drafts
 for update to authenticated using (exists (
  select 1 from public.social_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
 )) with check (exists (
  select 1 from public.social_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
 ));

create policy "owners read approval history" on public.social_approvals
 for select to authenticated using (owner_id = auth.uid());
create policy "owners record approval decisions" on public.social_approvals
 for insert to authenticated with check (owner_id = auth.uid());

create policy "owners read audit log" on public.social_audit_log
 for select to authenticated using (exists (
  select 1 from public.social_workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
 ));

-- Deliberately no client policy for provider tokens or publishing credentials.
-- Store OAuth refresh/access tokens only in server-side secret storage.
-- Publishing must be performed by a server function that re-checks owner approval,
-- content_version, target networks, and scheduled_for immediately before the API call.
