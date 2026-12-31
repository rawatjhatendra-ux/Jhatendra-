-- CREATOR AI — Supabase-Compatible PostgreSQL Schema with Row Level Security (RLS)
-- Note: In AI Studio, the live database runs on managed Cloud SQL for PostgreSQL via Drizzle ORM.
-- Apply this file directly in Supabase SQL Editor if deploying externally with Supabase Auth.

create extension if not exists "pgcrypto";

-- 1. users (mirrors auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text default '',
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. profiles
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  channel_name text default '',
  niche text default 'Tech & AI Tutorials',
  target_audience text default '',
  brand_voice text default 'Clear, energetic, practical',
  upload_cadence text default '1 long-form + 3 Shorts / week',
  default_model text default 'gemini-helium',
  updated_at timestamptz not null default now()
);

-- 3. youtube_channels
create table if not exists public.youtube_channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  channel_id text not null,
  title text not null,
  handle text default '',
  subscriber_count integer default 0,
  view_count bigint default 0,
  video_count integer default 0,
  watch_time_hours integer default 0,
  is_connected boolean not null default false,
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  folder text not null default 'General',
  title text not null,
  topic text default '',
  status text not null default 'idea',
  description text default '',
  workflow_state jsonb default '{}'::jsonb,
  target_publish_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. video_ideas
create table if not exists public.video_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  niche text default '',
  angle text default '',
  keyword text default '',
  score integer default 0,
  notes text default '',
  format text not null default 'long-form',
  created_at timestamptz not null default now()
);

-- 6. scripts
create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  script_type text not null default 'educational',
  writing_style text not null default 'engaging',
  hook text default '',
  body text not null,
  cta text default '',
  scenes jsonb default '[]'::jsonb,
  voiceover_notes text default '',
  word_count integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. thumbnails
create table if not exists public.thumbnails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  overlay_text text default '',
  concept text not null,
  image_prompt text not null,
  color_palette text default '',
  composition text default '',
  critique text default '',
  created_at timestamptz not null default now()
);

-- 8. content_calendar
create table if not exists public.content_calendar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  format text not null default 'long-form',
  status text not null default 'planned',
  scheduled_date date not null,
  reminder_enabled boolean not null default true,
  notes text default '',
  created_at timestamptz not null default now()
);

-- 9. analytics_snapshots
create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  channel_id text default '',
  snapshot_date date not null,
  views bigint not null default 0,
  subscribers integer not null default 0,
  watch_time_hours integer not null default 0,
  ctr_percent numeric(5,2) default 0,
  avg_retention_percent numeric(5,2) default 0,
  source text not null default 'manual',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 10. conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  agent_type text not null default 'master',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  routed_agent text default 'master',
  structured_payload jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 12. subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'agency')),
  status text not null default 'active',
  monthly_credit_limit integer not null default 100,
  credits_used integer not null default 0,
  stripe_customer_id text default '',
  stripe_subscription_id text default '',
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

-- 13. ai_usage
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  agent_type text not null,
  model text not null default 'gemini-helium',
  credits_charged integer not null default 1,
  input_chars integer not null default 0,
  output_chars integer not null default 0,
  created_at timestamptz not null default now()
);

-- 14. production_tasks
create table if not exists public.production_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  stage text not null default 'pre-production',
  completed boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security on every table
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.youtube_channels enable row level security;
alter table public.projects enable row level security;
alter table public.video_ideas enable row level security;
alter table public.scripts enable row level security;
alter table public.thumbnails enable row level security;
alter table public.content_calendar enable row level security;
alter table public.analytics_snapshots enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.ai_usage enable row level security;
alter table public.production_tasks enable row level security;

-- Owner-only policies
create policy "users_select_own" on public.users for select using (auth.uid() = id);
create policy "users_update_own" on public.users for update using (auth.uid() = id);

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'youtube_channels', 'projects', 'video_ideas', 'scripts',
    'thumbnails', 'content_calendar', 'analytics_snapshots', 'conversations',
    'messages', 'subscriptions', 'ai_usage', 'production_tasks'
  ] loop
    execute format('create policy "%s_all_own" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id);', tbl, tbl);
  end loop;
end $$;
