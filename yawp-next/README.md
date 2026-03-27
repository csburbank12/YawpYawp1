# 🗣️ YAWP

**"I sound my barbaric yawp over the roofs of the world."** — Walt Whitman

A social platform for humans. Text-first, chronological, no algorithms. Be yourself or be gone.

---

## Features

**Core**
- 280-character yawps, chronological feed with realtime updates
- Echoes (re-yawps), likes, replies
- Follow system with follower/following counts

**Profiles (MySpace Energy)**
- Customizable emoji avatars + image upload
- Profile songs, editable bio, interest tags
- 6 color themes: Terminal, Ocean, Sunset, Vaporwave, Forest, MySpace OG
- Role badges (user / moderator / admin)

**Messaging**
- Direct messages with realtime delivery
- Read receipts, conversation list with unread badges

**Discovery**
- Full-text search across users, yawps, and hashtags
- Trending hashtags (auto-extracted from yawps)
- "Who to Follow" suggestions based on reputation and follower count

**Moderation**
- Reputation system (0–100), auto-mute below 20
- Community flagging (3+ flags = review)
- Democratic ban voting (5 votes = auto-ban)
- Role-based mod powers (moderators/admins can direct-ban)
- Personal blocking with unblock management

**Safety & Auth**
- Login, signup, forgot password (email reset)
- Rate limiting (5-second cooldown between yawps)
- Row Level Security on all tables
- Realtime unread counts for DMs and notifications

**Mobile**
- Responsive layout: sidebar on desktop, bottom tab bar on mobile
- Touch-friendly navigation and compact UI

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth |
| Realtime | Supabase Realtime |
| Storage | Supabase Storage (avatars) |
| State | Zustand |
| Styling | Tailwind CSS + CSS Variables |
| Hosting | Vercel |

---

## Quick Start

```bash
# 1. Install
npm install

# 2. Set up env
cp .env.example .env.local
# Fill in your Supabase URL and anon key

# 3. Run migrations
# Paste both SQL files from supabase/migrations/ into Supabase SQL Editor

# 4. Start
npm run dev
```

See the full deployment guide (`yawp-deployment-guide.md`) for step-by-step instructions.

---

## Project Structure (37 files)

```
app/
  auth/page.tsx              Login / signup / forgot password
  feed/page.tsx              Chronological feed with composer
  dms/page.tsx               Direct messages
  notifications/page.tsx     Notification center
  profile/[handle]/page.tsx  User profiles
  profile/page.tsx           Redirect to own profile
  search/page.tsx            Search + trending + who to follow
  mod/page.tsx               Moderation panel
  api/auth/callback/route.ts Password reset callback

components/
  AppShell.tsx               Responsive shell (header, sidebar, mobile nav)
  YawpCard.tsx               Individual post with actions
  YawpComposer.tsx           Post creation box
  YawpFeed.tsx               Feed with realtime + blocking

lib/
  supabase.ts                Browser + server clients
  database.types.ts          TypeScript types
  themes.ts                  Theme system (6 presets)
  store.ts                   Zustand global state

supabase/migrations/
  001_initial_schema.sql     Core tables, RLS, triggers
  002_roles_search_avatars.sql  Roles, search, storage, rate limiting
```

---

## License

MIT
