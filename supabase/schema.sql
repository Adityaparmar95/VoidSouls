-- VoidSouls — Supabase PostgreSQL Schema & Row-Level Security
-- Hardened for Supabase Advisors (private trigger schema, scoped RLS, explicit grants).

create extension if not exists pgcrypto;
create schema if not exists private;

-- 1. Mood Check-ins (private per authenticated user)
create table if not exists public.check_ins (
  id text primary key default ('checkin_' || encode(gen_random_bytes(6), 'hex')),
  user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null check (mood in ('overwhelmed', 'restless', 'grounded', 'hopeful', 'drained', 'anxious')),
  tags text[] not null default '{}',
  note text,
  created_at timestamptz not null default now()
);

create index if not exists check_ins_user_created_idx
  on public.check_ins (user_id, created_at desc);

alter table public.check_ins enable row level security;
grant select, insert, delete on public.check_ins to authenticated;

drop policy if exists "Users read own check-ins" on public.check_ins;
create policy "Users read own check-ins"
  on public.check_ins for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own check-ins" on public.check_ins;
create policy "Users insert own check-ins"
  on public.check_ins for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own check-ins" on public.check_ins;
create policy "Users delete own check-ins"
  on public.check_ins for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2. Student Interest Circles
create table if not exists public.circles (
  id text primary key default ('circle_' || encode(gen_random_bytes(6), 'hex')),
  title text not null,
  description text not null,
  tag text not null,
  member_count integer not null default 1,
  is_private boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists circles_title_idx on public.circles (title);
create index if not exists circles_created_by_idx on public.circles (created_by);

alter table public.circles enable row level security;
grant select on public.circles to anon, authenticated;
grant insert on public.circles to authenticated;

drop policy if exists "Anyone can view public circles" on public.circles;
create policy "Anyone can view public circles"
  on public.circles for select
  to anon, authenticated
  using (is_private = false or (select auth.uid()) = created_by);

drop policy if exists "Authenticated users create circles" on public.circles;
create policy "Authenticated users create circles"
  on public.circles for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

-- 3. Circle Memberships (per user) + atomic count trigger in private schema
create table if not exists public.circle_memberships (
  circle_id text not null references public.circles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create index if not exists circle_memberships_user_idx
  on public.circle_memberships (user_id);

alter table public.circle_memberships enable row level security;
grant select, insert on public.circle_memberships to authenticated;

drop policy if exists "Users view own circle memberships" on public.circle_memberships;
create policy "Users view own circle memberships"
  on public.circle_memberships for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users join circles as themselves" on public.circle_memberships;
create policy "Users join circles as themselves"
  on public.circle_memberships for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create or replace function private.increment_circle_member_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.circles
  set member_count = member_count + 1
  where id = new.circle_id;
  return new;
end;
$$;

drop trigger if exists on_circle_membership_added on public.circle_memberships;
create trigger on_circle_membership_added
  after insert on public.circle_memberships
  for each row
  execute function private.increment_circle_member_count();

-- 4. Feedback Entries
create table if not exists public.feedback_entries (
  id text primary key default ('feedback_' || encode(gen_random_bytes(6), 'hex')),
  user_id uuid references auth.users(id) on delete set null,
  sender_name text not null,
  sender_email text not null,
  recipient_email text not null default 'adityaparmar.9995@gmail.com',
  category text not null check (category in ('ui', 'feature', 'bug', 'general')),
  rating integer not null check (rating between 1 and 5),
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists feedback_entries_user_idx
  on public.feedback_entries (user_id, created_at desc);

alter table public.feedback_entries enable row level security;
grant select, insert on public.feedback_entries to authenticated;

drop policy if exists "Authenticated users submit feedback" on public.feedback_entries;
create policy "Authenticated users submit feedback"
  on public.feedback_entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users view own feedback" on public.feedback_entries;
create policy "Users view own feedback"
  on public.feedback_entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Creator Auth Notification Log
create table if not exists public.auth_events (
  id text primary key default ('auth_' || encode(gen_random_bytes(6), 'hex')),
  event_type text not null check (event_type in ('login', 'signup', 'demo')),
  user_name text not null,
  user_email text not null,
  notify_recipient text not null default 'adityaparmar.9995@gmail.com',
  email_dispatched boolean not null default false,
  delivery_note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists auth_events_created_idx
  on public.auth_events (created_at desc);

alter table public.auth_events enable row level security;
grant select, insert on public.auth_events to authenticated;

drop policy if exists "Authenticated users log own auth event" on public.auth_events;
create policy "Authenticated users log own auth event"
  on public.auth_events for insert
  to authenticated
  with check (lower(user_email) = lower(coalesce(((select auth.jwt()) ->> 'email'), '')));

drop policy if exists "Creator reads auth events" on public.auth_events;
create policy "Creator reads auth events"
  on public.auth_events for select
  to authenticated
  using (lower(coalesce(((select auth.jwt()) ->> 'email'), '')) = 'adityaparmar.9995@gmail.com');

-- Seed default circles
insert into public.circles (id, title, description, tag, member_count, is_private)
values
  ('circle_first_year', 'First-Year Adjustment', 'Navigating a new campus, routines, and finding your feet together.', 'New students', 142, false),
  ('circle_imposter_stem', 'Imposter Syndrome in STEM', 'Quiet the inner critic. You belong in that lecture hall.', 'STEM', 89, false),
  ('circle_creative_outlets', 'Creative Outlets', 'Share art, writing, music — whatever helps you process the week.', 'Arts', 124, false),
  ('circle_financial_budgeting', 'Financial Budgeting', 'Student loans, part-time jobs, and stretching a tight budget.', 'Practical', 67, false),
  ('circle_homesickness', 'Homesickness', 'Missing home? You''re not alone in missing it.', 'Support', 53, false),
  ('circle_career_uncertainty', 'Career Uncertainty', 'Not sure what comes after graduation? Talk it through here.', 'Future', 91, false)
on conflict (id) do nothing;

-- 6. Private Journal Entries
create table if not exists public.journal_entries (
  id text primary key default ('journal_' || encode(gen_random_bytes(6), 'hex')),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists journal_entries_user_created_idx
  on public.journal_entries (user_id, created_at desc);

alter table public.journal_entries enable row level security;
grant select, insert, update, delete on public.journal_entries to authenticated;

drop policy if exists "Users read own journal entries" on public.journal_entries;
create policy "Users read own journal entries"
  on public.journal_entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own journal entries" on public.journal_entries;
create policy "Users insert own journal entries"
  on public.journal_entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own journal entries" on public.journal_entries;
create policy "Users update own journal entries"
  on public.journal_entries for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own journal entries" on public.journal_entries;
create policy "Users delete own journal entries"
  on public.journal_entries for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 7. Hackathon v2 Upgrades: check-in energy/stress, encrypted AI journal reflection, & live Circles peer feed
alter table public.check_ins
  add column if not exists energy integer not null default 3 check (energy between 1 and 5),
  add column if not exists stress integer not null default 3 check (stress between 1 and 5);

alter table public.journal_entries
  add column if not exists ai_reflection text;

create table if not exists public.circle_posts (
  id text primary key default ('cpost_' || encode(gen_random_bytes(6), 'hex')),
  user_id uuid references auth.users(id) on delete set null,
  author_alias text not null,
  topic text not null check (topic in ('Exam Stress', 'Loneliness', 'Late-Night Overthinking', 'Small Wins')),
  body text not null check (char_length(body) between 6 and 500),
  hear_you_count integer not null default 0,
  strength_count integer not null default 0,
  relatable_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists circle_posts_created_idx on public.circle_posts (created_at desc);
create index if not exists circle_posts_topic_idx on public.circle_posts (topic, created_at desc);
create index if not exists circle_posts_user_idx on public.circle_posts (user_id);

alter table public.circle_posts enable row level security;
grant select on public.circle_posts to anon, authenticated;
grant insert on public.circle_posts to authenticated;

drop policy if exists "Anyone can view circle support posts" on public.circle_posts;
create policy "Anyone can view circle support posts"
  on public.circle_posts for select to anon, authenticated using (true);

drop policy if exists "Authenticated users publish peer support posts" on public.circle_posts;
create policy "Authenticated users publish peer support posts"
  on public.circle_posts for insert to authenticated with check ((select auth.uid()) = user_id);

create table if not exists public.circle_post_reactions (
  post_id text not null references public.circle_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reaction text not null check (reaction in ('hear_you', 'strength', 'relatable')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, reaction)
);

create index if not exists circle_post_reactions_user_idx on public.circle_post_reactions (user_id);

alter table public.circle_post_reactions enable row level security;
grant select, insert, delete on public.circle_post_reactions to authenticated;

drop policy if exists "Users view own post reactions" on public.circle_post_reactions;
create policy "Users view own post reactions"
  on public.circle_post_reactions for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users add own post reactions" on public.circle_post_reactions;
create policy "Users add own post reactions"
  on public.circle_post_reactions for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users remove own post reactions" on public.circle_post_reactions;
create policy "Users remove own post reactions"
  on public.circle_post_reactions for delete to authenticated using ((select auth.uid()) = user_id);
