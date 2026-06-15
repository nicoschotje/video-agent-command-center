create extension if not exists "pgcrypto";

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id text,
  title text not null,
  original_brief text not null,
  final_prompt text,
  provider text not null default 'mock',
  model text,
  duration_seconds integer,
  aspect_ratio text,
  size text,
  status text not null default 'draft',
  provider_job_id text,
  output_url text,
  thumbnail_url text,
  error_message text,
  cost_estimate numeric,
  metadata jsonb default '{}'::jsonb,
  approved_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.prompt_templates (
  id uuid primary key default gen_random_uuid(),
  user_id text,
  name text not null,
  category text,
  template text not null,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.video_reviews (
  id uuid primary key default gen_random_uuid(),
  video_id uuid references public.videos(id) on delete cascade,
  user_id text,
  rating integer,
  approved boolean,
  notes text,
  created_at timestamptz default now()
);

create table if not exists public.provider_settings (
  id uuid primary key default gen_random_uuid(),
  user_id text,
  provider text not null,
  enabled boolean default true,
  default_model text,
  config_json jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists videos_user_id_idx on public.videos(user_id);
create index if not exists videos_status_idx on public.videos(status);
create index if not exists videos_provider_idx on public.videos(provider);
create index if not exists videos_created_at_idx on public.videos(created_at desc);
create index if not exists prompt_templates_user_id_idx on public.prompt_templates(user_id);
create index if not exists prompt_templates_category_idx on public.prompt_templates(category);

alter table public.videos enable row level security;
alter table public.prompt_templates enable row level security;
alter table public.video_reviews enable row level security;
alter table public.provider_settings enable row level security;

-- Data API exposure is project-setting dependent in newer Supabase projects.
-- Grant table access deliberately only when auth/RLS policies are ready for your production access model.
