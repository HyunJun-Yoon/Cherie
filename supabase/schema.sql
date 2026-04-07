-- Cherie MVP schema: Instagram-style follows + company news feed.
create extension if not exists pgcrypto;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handle text not null unique,
  industry text,
  description text,
  logo_url text,
  website_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, company_id)
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  summary text,
  url text not null unique,
  source text,
  image_url text,
  published_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists companies_name_idx on public.companies(name);
create index if not exists companies_handle_idx on public.companies(handle);
create index if not exists follows_user_idx on public.follows(user_id);
create index if not exists follows_company_idx on public.follows(company_id);
create index if not exists articles_company_published_idx on public.articles(company_id, published_at desc);

alter table public.companies enable row level security;
alter table public.follows enable row level security;
alter table public.articles enable row level security;

-- Everyone signed in can browse companies and news.
drop policy if exists "companies are readable by authenticated users" on public.companies;
create policy "companies are readable by authenticated users"
  on public.companies
  for select
  to authenticated
  using (true);

drop policy if exists "articles are readable by authenticated users" on public.articles;
create policy "articles are readable by authenticated users"
  on public.articles
  for select
  to authenticated
  using (true);

-- Users manage only their own follow records.
drop policy if exists "users can read own follows" on public.follows;
create policy "users can read own follows"
  on public.follows
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "users can insert own follows" on public.follows;
create policy "users can insert own follows"
  on public.follows
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users can delete own follows" on public.follows;
create policy "users can delete own follows"
  on public.follows
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Optional: quick seed data for local testing.
insert into public.companies (name, handle, industry, description, website_url)
values
  ('OpenAI', 'openai', 'AI', 'AI research and deployment company.', 'https://openai.com'),
  ('NVIDIA', 'nvidia', 'Semiconductors', 'Computing platform company for AI and graphics.', 'https://www.nvidia.com'),
  ('Tesla', 'tesla', 'Automotive', 'Electric vehicles and energy products.', 'https://www.tesla.com')
on conflict (handle) do nothing;
