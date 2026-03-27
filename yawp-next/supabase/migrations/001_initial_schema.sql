-- ============================================
-- YAWP — Database Schema
-- ============================================
-- Run with: supabase db push
-- Or paste into Supabase Dashboard → SQL Editor

-- ─── Profiles ───
-- Extends Supabase auth.users with public profile data
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  handle text unique not null check (char_length(handle) between 3 and 30),
  display_name text not null check (char_length(display_name) between 1 and 50),
  avatar_emoji text default '🧑',
  bio text check (char_length(bio) <= 280),
  profile_song text check (char_length(profile_song) <= 200),
  header_color text default '#1a3a2a',
  theme text default 'terminal',
  interests text[] default '{}',
  reputation int default 50 check (reputation between 0 and 100),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Yawps (posts) ───
create table public.yawps (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  content text not null check (char_length(content) between 1 and 280),
  reply_to_id uuid references public.yawps(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_yawps_author on public.yawps(author_id);
create index idx_yawps_created on public.yawps(created_at desc);
create index idx_yawps_reply_to on public.yawps(reply_to_id) where reply_to_id is not null;

-- ─── Likes ───
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  yawp_id uuid references public.yawps(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, yawp_id)
);

-- ─── Echoes (re-yawps) ───
create table public.echoes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  yawp_id uuid references public.yawps(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, yawp_id)
);

-- ─── Follows ───
create table public.follows (
  id uuid default gen_random_uuid() primary key,
  follower_id uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(follower_id, following_id),
  check (follower_id != following_id)
);

create index idx_follows_follower on public.follows(follower_id);
create index idx_follows_following on public.follows(following_id);

-- ─── Direct Messages ───
create table public.direct_messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  content text not null check (char_length(content) between 1 and 2000),
  read boolean default false,
  created_at timestamptz default now(),
  check (sender_id != receiver_id)
);

create index idx_dm_sender on public.direct_messages(sender_id, created_at desc);
create index idx_dm_receiver on public.direct_messages(receiver_id, created_at desc);

-- ─── Flags (content moderation) ───
create table public.flags (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.profiles(id) on delete cascade not null,
  yawp_id uuid references public.yawps(id) on delete cascade not null,
  reason text check (char_length(reason) <= 500),
  created_at timestamptz default now(),
  unique(reporter_id, yawp_id)
);

-- ─── Ban Votes (community moderation) ───
create table public.ban_votes (
  id uuid default gen_random_uuid() primary key,
  voter_id uuid references public.profiles(id) on delete cascade not null,
  target_user_id uuid references public.profiles(id) on delete cascade not null,
  vote text not null check (vote in ('ban', 'keep')),
  created_at timestamptz default now(),
  unique(voter_id, target_user_id),
  check (voter_id != target_user_id)
);

-- ─── Blocks (personal) ───
create table public.blocks (
  id uuid default gen_random_uuid() primary key,
  blocker_id uuid references public.profiles(id) on delete cascade not null,
  blocked_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(blocker_id, blocked_id),
  check (blocker_id != blocked_id)
);

-- ─── Bans (platform-level) ───
create table public.bans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  banned_by uuid references public.profiles(id) on delete set null,
  reason text,
  created_at timestamptz default now()
);

-- ─── Notifications ───
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('like', 'echo', 'follow', 'reply', 'mention', 'ban_vote')),
  actor_id uuid references public.profiles(id) on delete cascade not null,
  yawp_id uuid references public.yawps(id) on delete cascade,
  read boolean default false,
  created_at timestamptz default now()
);

create index idx_notifications_user on public.notifications(user_id, created_at desc);
create index idx_notifications_unread on public.notifications(user_id) where read = false;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table public.profiles enable row level security;
alter table public.yawps enable row level security;
alter table public.likes enable row level security;
alter table public.echoes enable row level security;
alter table public.follows enable row level security;
alter table public.direct_messages enable row level security;
alter table public.flags enable row level security;
alter table public.ban_votes enable row level security;
alter table public.blocks enable row level security;
alter table public.bans enable row level security;
alter table public.notifications enable row level security;

-- Profiles: public read, own write
create policy "Profiles are publicly visible" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Yawps: public read (excluding blocked/banned), own write
create policy "Yawps are publicly visible" on public.yawps for select using (
  not exists (select 1 from public.bans where bans.user_id = yawps.author_id)
);
create policy "Users can create yawps" on public.yawps for insert with check (auth.uid() = author_id);
create policy "Users can delete own yawps" on public.yawps for delete using (auth.uid() = author_id);

-- Likes
create policy "Likes are visible" on public.likes for select using (true);
create policy "Users can like" on public.likes for insert with check (auth.uid() = user_id);
create policy "Users can unlike" on public.likes for delete using (auth.uid() = user_id);

-- Echoes
create policy "Echoes are visible" on public.echoes for select using (true);
create policy "Users can echo" on public.echoes for insert with check (auth.uid() = user_id);
create policy "Users can un-echo" on public.echoes for delete using (auth.uid() = user_id);

-- Follows
create policy "Follows are visible" on public.follows for select using (true);
create policy "Users can follow" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Users can unfollow" on public.follows for delete using (auth.uid() = follower_id);

-- DMs: only sender and receiver can see
create policy "DMs visible to participants" on public.direct_messages for select using (
  auth.uid() = sender_id or auth.uid() = receiver_id
);
create policy "Users can send DMs" on public.direct_messages for insert with check (auth.uid() = sender_id);
create policy "Receiver can mark as read" on public.direct_messages for update using (auth.uid() = receiver_id);

-- Flags
create policy "Users can flag" on public.flags for insert with check (auth.uid() = reporter_id);
create policy "Own flags visible" on public.flags for select using (auth.uid() = reporter_id);

-- Ban votes
create policy "Users can vote" on public.ban_votes for insert with check (auth.uid() = voter_id);
create policy "Votes are visible" on public.ban_votes for select using (true);

-- Blocks
create policy "Own blocks visible" on public.blocks for select using (auth.uid() = blocker_id);
create policy "Users can block" on public.blocks for insert with check (auth.uid() = blocker_id);
create policy "Users can unblock" on public.blocks for delete using (auth.uid() = blocker_id);

-- Bans
create policy "Bans are visible" on public.bans for select using (true);

-- Notifications
create policy "Own notifications visible" on public.notifications for select using (auth.uid() = user_id);
create policy "System can create notifications" on public.notifications for insert with check (true);
create policy "Users can mark own as read" on public.notifications for update using (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, handle, display_name)
  values (
    new.id,
    '@' || lower(split_part(new.email, '@', 1)),
    split_part(new.email, '@', 1)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Auto-update reputation when flagged (reduce by 3 per flag)
create or replace function public.update_reputation_on_flag()
returns trigger as $$
begin
  update public.profiles
  set reputation = greatest(0, reputation - 3)
  where id = (select author_id from public.yawps where id = new.yawp_id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_flag_created
  after insert on public.flags
  for each row execute function public.update_reputation_on_flag();

-- Auto-ban when ban votes reach threshold (5 votes)
create or replace function public.check_ban_threshold()
returns trigger as $$
declare
  ban_count int;
  keep_count int;
begin
  select
    count(*) filter (where vote = 'ban'),
    count(*) filter (where vote = 'keep')
  into ban_count, keep_count
  from public.ban_votes
  where target_user_id = new.target_user_id;

  if ban_count >= 5 and ban_count > keep_count then
    insert into public.bans (user_id, banned_by, reason)
    values (new.target_user_id, new.voter_id, 'Community ban vote')
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_ban_vote
  after insert on public.ban_votes
  for each row execute function public.check_ban_threshold();

-- Auto-mute users with rep < 20 (their yawps get hidden via RLS)
-- This is handled at the application layer by checking reputation

-- Enable realtime for DMs and notifications
alter publication supabase_realtime add table public.direct_messages;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.yawps;
