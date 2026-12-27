create table if not exists public.ai_memories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'preference' check (char_length(category) between 1 and 40),
  content text not null check (char_length(content) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ai_memories_owner_created_idx
  on public.ai_memories (owner_id, created_at desc);
alter table public.ai_memories enable row level security;
revoke all privileges on table public.ai_memories from anon;
revoke all privileges on table public.ai_memories from authenticated;
grant select, insert, delete on table public.ai_memories to authenticated;
create policy "Users read own AI memories" on public.ai_memories
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Users add own AI memories" on public.ai_memories
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Users delete own AI memories" on public.ai_memories
  for delete to authenticated using ((select auth.uid()) = owner_id);