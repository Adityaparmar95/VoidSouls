-- VoidSouls — Supabase PostgreSQL Schema & Row-Level Security
-- Paste and run this once in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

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

drop policy if exists "Users read own check-ins" on public.check_ins;
create policy "Users read own check-ins"
  on public.check_ins for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own check-ins" on public.check_ins;
create policy "Users insert own check-ins"
  on public.check_ins for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own check-ins" on public.check_ins;
create policy "Users delete own check-ins"
  on public.check_ins for delete
  to authenticated
  using (auth.uid() = user_id);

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

alter table public.circles enable row level security;

drop policy if exists "Anyone can view public circles" on public.circles;
create policy "Anyone can view public circles"
  on public.circles for select
  to anon, authenticated
  using (is_private = false or auth.uid() = created_by);

drop policy if exists "Authenticated users create circles" on public.circles;
create policy "Authenticated users create circles"
  on public.circles for insert
  to authenticated
  with check (auth.uid() = created_by);

-- 3. Circle Memberships (per user)
create table if not exists public.circle_memberships (
  circle_id text not null references public.circles(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

alter table public.circle_memberships enable row level security;

drop policy if exists "Users view own circle memberships" on public.circle_memberships;
create policy "Users view own circle memberships"
  on public.circle_memberships for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users join circles as themselves" on public.circle_memberships;
create policy "Users join circles as themselves"
  on public.circle_memberships for insert
  to authenticated
  with check (auth.uid() = user_id);

create or replace function public.join_circle_safe(target_circle_id text)
returns public.circles
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  updated_circle public.circles;
begin
  if uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.circle_memberships (circle_id, user_id)
  values (target_circle_id, uid)
  on conflict do nothing;

  if found then
    update public.circles
    set member_count = member_count + 1
    where id = target_circle_id;
  end if;

  select * into updated_circle from public.circles where id = target_circle_id;
  return updated_circle;
end;
$$;

-- 4. Feedback Entries
create table if not exists public.feedback_entries (
  id text primary key default ('feedback_' || encode(gen_random_bytes(6), 'hex')),
  user_id uuid references auth.users(id) on delete set null,
  sender_name text not null,
  sender_email text not null,
  recipient_email text not null default 'mr.aditya9893@gmail.com',
  category text not null check (category in ('ui', 'feature', 'bug', 'general')),
  rating integer not null check (rating between 1 and 5),
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.feedback_entries enable row level security;

drop policy if exists "Authenticated users submit feedback" on public.feedback_entries;
create policy "Authenticated users submit feedback"
  on public.feedback_entries for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users view own feedback" on public.feedback_entries;
create policy "Users view own feedback"
  on public.feedback_entries for select
  to authenticated
  using (auth.uid() = user_id);

-- 5. Creator Auth Notification Log
create table if not exists public.auth_events (
  id text primary key default ('auth_' || encode(gen_random_bytes(6), 'hex')),
  event_type text not null check (event_type in ('login', 'signup', 'demo')),
  user_name text not null,
  user_email text not null,
  notify_recipient text not null default 'mr.aditya9893@gmail.com',
  email_dispatched boolean not null default false,
  delivery_note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.auth_events enable row level security;

drop policy if exists "Authenticated users log own auth event" on public.auth_events;
create policy "Authenticated users log own auth event"
  on public.auth_events for insert
  to authenticated
  with check (true);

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
