-- ============================================
-- YAWP — Migration 002: Roles, Search, Avatars, Rate Limiting
-- ============================================

-- ─── Add role system to profiles ───
alter table public.profiles
  add column if not exists role text default 'user' check (role in ('user', 'moderator', 'admin'));

-- ─── Add avatar URL (Supabase Storage) alongside emoji fallback ───
alter table public.profiles
  add column if not exists avatar_url text;

-- ─── Add last_yawp_at for rate limiting ───
alter table public.profiles
  add column if not exists last_yawp_at timestamptz;

-- ─── Full-text search index on yawps ───
alter table public.yawps
  add column if not exists search_vector tsvector
    generated always as (to_tsvector('english', content)) stored;

create index if not exists idx_yawps_search on public.yawps using gin(search_vector);

-- ─── Full-text search on profiles ───
alter table public.profiles
  add column if not exists search_vector tsvector
    generated always as (
      to_tsvector('english', coalesce(display_name, '') || ' ' || coalesce(handle, '') || ' ' || coalesce(bio, ''))
    ) stored;

create index if not exists idx_profiles_search on public.profiles using gin(search_vector);

-- ─── Hashtags table for trending ───
create table if not exists public.hashtags (
  id uuid default gen_random_uuid() primary key,
  tag text unique not null,
  usage_count int default 1,
  last_used_at timestamptz default now()
);

create index if not exists idx_hashtags_trending
  on public.hashtags(usage_count desc, last_used_at desc);

alter table public.hashtags enable row level security;
create policy "Hashtags are public" on public.hashtags for select using (true);

-- ─── Function to extract and track hashtags ───
create or replace function public.track_hashtags()
returns trigger as $$
declare
  tag text;
  tags text[];
begin
  -- Extract hashtags from content
  select array_agg(m[1]) into tags
  from regexp_matches(new.content, '#([a-zA-Z0-9_]+)', 'g') as m;

  if tags is not null then
    foreach tag in array tags loop
      insert into public.hashtags (tag, usage_count, last_used_at)
      values (lower(tag), 1, now())
      on conflict (tag) do update
        set usage_count = public.hashtags.usage_count + 1,
            last_used_at = now();
    end loop;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_yawp_track_hashtags
  after insert on public.yawps
  for each row execute function public.track_hashtags();

-- ─── Rate limiting function ───
-- Prevents more than 1 yawp per 5 seconds
create or replace function public.check_rate_limit()
returns trigger as $$
begin
  if exists (
    select 1 from public.profiles
    where id = new.author_id
      and last_yawp_at is not null
      and last_yawp_at > now() - interval '5 seconds'
  ) then
    raise exception 'Rate limited: please wait a few seconds between yawps';
  end if;

  update public.profiles set last_yawp_at = now() where id = new.author_id;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_yawp_rate_limit
  before insert on public.yawps
  for each row execute function public.check_rate_limit();

-- ─── Suggested follows function ───
-- Returns users not already followed, ordered by follower count
create or replace function public.suggested_follows(user_id uuid, limit_count int default 5)
returns setof public.profiles as $$
  select p.* from public.profiles p
  where p.id != user_id
    and p.id not in (select following_id from public.follows where follower_id = user_id)
    and p.id not in (select user_id from public.bans)
    and p.reputation >= 20
  order by (select count(*) from public.follows f where f.following_id = p.id) desc
  limit limit_count;
$$ language sql security definer;

-- ─── Update mod policies for role-based access ───
-- Allow moderators and admins to insert bans
create policy "Mods can ban" on public.bans
  for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('moderator', 'admin')
    )
  );

-- Allow mods to see all flags
create policy "Mods can see all flags" on public.flags
  for select using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('moderator', 'admin')
    )
  );

-- ─── Email notification preferences ───
alter table public.profiles
  add column if not exists email_notifications jsonb default '{"dms": true, "mentions": true, "follows": true, "likes": false}'::jsonb;

-- ─── Forgot password handled by Supabase Auth natively ───
-- No migration needed — configured in Supabase Dashboard

-- ─── Storage bucket for avatars ───
-- Run this in the SQL editor:
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Storage policies
create policy "Anyone can view avatars"
  on storage.objects for select using (bucket_id = 'avatars');

create policy "Users can upload own avatar"
  on storage.objects for insert with check (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update own avatar"
  on storage.objects for update using (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );
