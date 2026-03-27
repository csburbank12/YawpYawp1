-- ============================================
-- YAWP — Migration 003: Waitlist & Beta Invites
-- ============================================

-- ─── Waitlist for beta signups from landing page ───
create table if not exists public.waitlist (
  id uuid default gen_random_uuid() primary key,
  email text unique not null,
  created_at timestamptz default now(),
  invited boolean default false,
  invited_at timestamptz
);

-- Public can sign up for waitlist (no auth needed)
alter table public.waitlist enable row level security;
create policy "Anyone can join waitlist" on public.waitlist for insert with check (true);
create policy "Admins can view waitlist" on public.waitlist for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- ─── Beta invite codes ───
create table if not exists public.invite_codes (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  created_by uuid references public.profiles(id),
  used_by uuid references public.profiles(id),
  used_at timestamptz,
  created_at timestamptz default now()
);

alter table public.invite_codes enable row level security;
create policy "Codes are visible to creator" on public.invite_codes for select using (
  auth.uid() = created_by or used_by is null
);
create policy "Users can create codes" on public.invite_codes for insert with check (auth.uid() = created_by);
create policy "Anyone can use a code" on public.invite_codes for update with check (used_by is null);
