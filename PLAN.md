# Real-Time Polling App — Project Plan

## Overview

This project is a real-time polling application where authenticated users can create topics, cast votes, and discuss results through comments. Vote counts and new comments update live across all connected clients without a manual refresh.

### Goals

- Let users sign up, sign in, and maintain a public profile.
- Allow any signed-in user to create poll topics with a question and fixed answer options.
- Enforce one vote per user per topic while updating tallies in real time.
- Support threaded discussion via comments on each topic, also synced in real time.
- Deploy the production build to Netlify with environment variables managed securely.

### Tech Stack

| Layer | Technology | Role |
|-------|------------|------|
| Frontend | React 18 + Vite | UI, routing, client state |
| Backend / DB | Supabase (PostgreSQL) | Auth, data storage, Row Level Security |
| Real time | Supabase Realtime | Live vote and comment subscriptions |
| Hosting | Netlify | Static site hosting and CI deploys |

### Architecture

```
┌─────────────┐     HTTPS      ┌──────────────┐
│  React App  │ ◄────────────► │   Supabase   │
│   (Vite)    │   REST + WS    │ Auth + DB +  │
│  on Netlify │                │   Realtime   │
└─────────────┘                └──────────────┘
```

1. **Vite** builds the React SPA and serves it locally during development.
2. **Supabase Auth** handles email/password (or magic link) sessions; the client stores the JWT.
3. **Supabase client** reads and writes `profiles`, `topics`, `votes`, and `comments` through the PostgREST API.
4. **Row Level Security (RLS)** on every table ensures users can only perform allowed actions.
5. **Realtime channels** subscribe to `INSERT`/`UPDATE`/`DELETE` on `votes` and `comments` so UI state stays current.
6. **Netlify** hosts the `dist` folder; build-time env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are injected by Vite.

### Core User Flows

1. **Browse** — Visitors see a list of open topics and current vote totals (read-only until signed in).
2. **Authenticate** — Sign up creates an auth user and a matching `profiles` row via trigger.
3. **Create topic** — Signed-in user posts a question with 2–4 options; topic appears in the feed.
4. **Vote** — User selects one option; vote is persisted; all clients see updated counts instantly.
5. **Comment** — User adds a comment on a topic; comment stream updates live for everyone viewing that topic.
6. **Profile** — User can view and edit display name / avatar URL on their profile page.

---

## Data Model

All tables live in the `public` schema. Primary keys are UUIDs unless noted. Timestamps use `timestamptz` with `now()` defaults.

### Entity Relationship

```
auth.users (Supabase)
      │
      │ 1:1
      ▼
  profiles ──────┐
      │          │
      │ 1:N      │ 1:N
      ▼          ▼
   topics ◄── votes
      │
      │ 1:N
      ▼
  comments
```

### Table: `profiles`

Extends Supabase `auth.users` with app-specific public fields.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, FK → `auth.users(id)` ON DELETE CASCADE | Same ID as auth user |
| `username` | `text` | UNIQUE, NOT NULL | Public handle |
| `display_name` | `text` | | Friendly name shown in UI |
| `avatar_url` | `text` | | Optional image URL |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Account creation time |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last profile edit |

**Notes:** A database trigger on `auth.users` INSERT creates the corresponding `profiles` row. RLS: anyone can read profiles; only the owner can update their row.

### Table: `topics`

A poll question created by a user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Topic identifier |
| `author_id` | `uuid` | FK → `profiles(id)` ON DELETE CASCADE, NOT NULL | Creator |
| `title` | `text` | NOT NULL | Short headline |
| `question` | `text` | NOT NULL | Full poll question |
| `options` | `jsonb` | NOT NULL | Array of option strings, e.g. `["Yes", "No", "Maybe"]` |
| `is_open` | `boolean` | NOT NULL, default `true` | Whether new votes are accepted |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Creation time |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last edit |

**Notes:** Vote tallies are derived by aggregating the `votes` table (option index stored on each vote). RLS: authenticated users can create topics; anyone can read; only the author can update or close their topic.

### Table: `votes`

One row per user per topic — the user's chosen option.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Vote identifier |
| `topic_id` | `uuid` | FK → `topics(id)` ON DELETE CASCADE, NOT NULL | Poll being voted on |
| `user_id` | `uuid` | FK → `profiles(id)` ON DELETE CASCADE, NOT NULL | Voter |
| `option_index` | `smallint` | NOT NULL, CHECK (`option_index` >= 0) | Zero-based index into `topics.options` |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | When the vote was cast |

**Constraints:** `UNIQUE (topic_id, user_id)` — enforces one vote per user per topic.

**Notes:** Changing a vote is implemented as `UPDATE option_index` on the existing row (or delete + insert if preferred). Realtime publishes changes so all clients refresh counts. RLS: authenticated users can insert/update/delete only their own vote; anyone can read votes for tallying.

### Table: `comments`

Discussion text attached to a topic.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default `gen_random_uuid()` | Comment identifier |
| `topic_id` | `uuid` | FK → `topics(id)` ON DELETE CASCADE, NOT NULL | Parent topic |
| `author_id` | `uuid` | FK → `profiles(id)` ON DELETE CASCADE, NOT NULL | Comment author |
| `body` | `text` | NOT NULL | Comment content |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | Posted time |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | Last edit |

**Notes:** Realtime subscription on `comments` filtered by `topic_id` powers the live comment feed. RLS: authenticated users can insert; anyone can read; only the author can update or delete their comment.

### Derived Views (optional)

- **`topic_vote_counts`** — SQL view or client-side reduce grouping `votes` by `topic_id` and `option_index` for bar-chart display.
- **`topic_with_author`** — Join `topics` + `profiles` for feed cards showing creator username and avatar.

### Realtime Subscriptions

| Channel | Table(s) | Events | Purpose |
|---------|----------|--------|---------|
| `votes:topic_id=eq.{id}` | `votes` | INSERT, UPDATE, DELETE | Live poll results |
| `comments:topic_id=eq.{id}` | `comments` | INSERT, UPDATE, DELETE | Live comment thread |

Enable Realtime replication for `votes` and `comments` in the Supabase dashboard (or via SQL).

### Environment Variables

| Variable | Where | Description |
|----------|-------|-------------|
| `VITE_SUPABASE_URL` | Client (`.env.local`, Netlify) | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Client | Supabase anonymous/public key |

Never commit `.env` or `.env.local`; both are listed in `.gitignore`.

---

## Out of Scope (v1)

- Admin moderation dashboard
- Image uploads (avatar URLs only, external links)
- Private / invite-only topics
- Push notifications

## Success Criteria

- A deployed Netlify URL loads the app and connects to Supabase.
- Two browser windows on the same topic show vote and comment changes within one second.
- RLS prevents voting twice, editing others' content, or reading protected auth data.
