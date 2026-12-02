-- Run this once in Supabase > SQL Editor (New query > paste > Run).
create table if not exists public.reviews (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  rating       smallint not null check (rating between 1 and 5),
  comment      text not null default '' check (char_length(comment) <= 500),
  drama_slug   text check (drama_slug is null or drama_slug in ('haq','dua','haveli-number-13','muhabbat-ki-dastak','kuch-adhoora-sa')),
  status       text not null default 'published' check (status in ('published','hidden')),
  created_at   timestamptz not null default now()
);
create index if not exists reviews_slug_idx on public.reviews (drama_slug, created_at desc);
alter table public.reviews enable row level security;
-- everyone may read published reviews
create policy "read published reviews" on public.reviews for select using (status = 'published');
-- a signed-in user may add a review as themselves (new reviews are always 'published')
create policy "add own review" on public.reviews for insert to authenticated with check (auth.uid() = user_id and status = 'published');
-- a user may delete their own review
create policy "delete own review" on public.reviews for delete to authenticated using (auth.uid() = user_id);
-- To hide an abusive review: Table Editor > reviews > set status to 'hidden' (or delete the row).

-- ===================== PART 2: owner dashboard, members list, visitor counter (run after part 1) =====================
-- 1) Who is the site owner? Replace the email below with YOUR sign-in email, then run.
create table if not exists public.admins (email text primary key);
insert into public.admins (email) values ('PUT-YOUR-EMAIL-HERE@example.com') on conflict do nothing;
alter table public.admins enable row level security;     -- no policies: only is_admin() can look inside
create or replace function public.is_admin() returns boolean language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))) $$;

-- 2) Members list (filled automatically whenever someone creates an account)
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text, created_at timestamptz not null default now());
alter table public.profiles enable row level security;
drop policy if exists "owner reads members" on public.profiles;
create policy "owner reads members" on public.profiles for select to authenticated using (public.is_admin());
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles (id, display_name) select id, coalesce(raw_user_meta_data ->> 'display_name', split_part(email, '@', 1)) from auth.users on conflict do nothing;

-- 3) Anonymous visit counter (only filled when the visitor accepts cookies)
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) <= 200),
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  referrer text check (referrer is null or char_length(referrer) <= 100),
  created_at timestamptz not null default now());
create index if not exists page_views_created_idx on public.page_views (created_at);
alter table public.page_views enable row level security;
drop policy if exists "anyone adds a page view" on public.page_views;
create policy "anyone adds a page view" on public.page_views for insert to anon, authenticated with check (true);
drop policy if exists "owner reads page views" on public.page_views;
create policy "owner reads page views" on public.page_views for select to authenticated using (public.is_admin());

-- 4) Owner can also see hidden reviews (for the backup export)
drop policy if exists "owner reads all reviews" on public.reviews;
create policy "owner reads all reviews" on public.reviews for select to authenticated using (public.is_admin());
