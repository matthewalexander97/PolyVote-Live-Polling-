# Build Steps — Real-Time Polling App

Incremental build plan. Complete each step in order. Do not skip ahead until the **Verify Checkpoint** for the current step passes.

---

## Step 1 — Repository and ignore rules

**Work**

- Confirm `.gitignore` excludes `node_modules`, `.env`, `.env.local`, `dist`, and `.netlify`.
- Commit initial project docs (`PLAN.md`, `BUILD_STEPS.md`) when ready.

**Verify Checkpoint**

- [ ] Running `git status` does not list `node_modules`, `.env`, `.env.local`, `dist`, or `.netlify` when those paths exist locally.
- [ ] `.gitignore` is present at the repository root with all five entries.

---

## Step 2 — Scaffold Vite + React app

**Work**

- Run `npm create vite@latest . -- --template react` (or equivalent) in the project root.
- Install dependencies with `npm install`.
- Start the dev server with `npm run dev`.
- Replace the default Vite boilerplate with a minimal app shell (app title: "Poll Live" or similar).

**Verify Checkpoint**

- [ ] `npm run dev` starts without errors.
- [ ] Browser at `http://localhost:5173` shows the custom app shell, not the default Vite + React logo page.
- [ ] `npm run build` completes and outputs a `dist` folder (ignored by git).

---

## Step 3 — Supabase project and client setup

**Work**

- Create a Supabase project in the dashboard.
- Copy project URL and anon key into `.env.local`:
  ```
  VITE_SUPABASE_URL=https://xxxx.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJ...
  ```
- Add `src/lib/supabase.js` (or `.ts`) exporting a configured Supabase client using `import.meta.env`.
- Log a test query or auth session check from the app on load (remove debug UI before Step 6).

**Verify Checkpoint**

- [ ] `.env.local` exists locally and is **not** tracked by git.
- [ ] App loads without "missing env var" errors in the browser console.
- [ ] Supabase client initializes (no CORS or 401 on a simple `select` or `getSession` call).

---

## Step 4 — Database schema (profiles, topics, votes, comments)

**Work**

- In the Supabase SQL editor, create tables matching `PLAN.md`:
  - `profiles`
  - `topics`
  - `votes` (with `UNIQUE (topic_id, user_id)`)
  - `comments`
- Add foreign keys, `CHECK` on `option_index`, and `updated_at` triggers where needed.
- Create a trigger on `auth.users` INSERT to auto-insert a `profiles` row.
- Enable Realtime for `votes` and `comments`.

**Verify Checkpoint**

- [ ] All four tables appear in the Supabase Table Editor with correct columns and constraints.
- [ ] Inserting a test user via Auth creates a matching `profiles` row automatically.
- [ ] Realtime is enabled for `votes` and `comments` in Supabase replication settings.

---

## Step 5 — Row Level Security policies

**Work**

- Enable RLS on all four tables.
- Add policies per `PLAN.md`:
  - **profiles:** public read; owner update.
  - **topics:** public read; authenticated insert; author update/delete.
  - **votes:** public read; authenticated insert/update/delete own vote only.
  - **comments:** public read; authenticated insert; author update/delete.
- Test policies with the Supabase SQL editor or API using anon vs authenticated roles.

**Verify Checkpoint**

- [ ] Unauthenticated client cannot insert a vote or comment (request fails with RLS error).
- [ ] Authenticated user A cannot update user B's profile, vote, or comment.
- [ ] Anyone can read topics, vote tallies, and comments.

---

## Step 6 — Authentication UI

**Work**

- Add sign-up, sign-in, and sign-out flows using Supabase Auth (email + password is sufficient).
- Show auth state in the header (signed in as username / sign-in button).
- Redirect or gate create/vote/comment actions behind auth (friendly message for guests).

**Verify Checkpoint**

- [ ] New user can sign up and is signed in automatically.
- [ ] Sign out clears session; protected actions prompt sign-in.
- [ ] Refreshing the page preserves the session.
- [ ] A `profiles` row exists for the new user with expected `id`.

---

## Step 7 — Topic list and create form

**Work**

- Build a home page listing all topics (title, question snippet, author, created date).
- Add a "Create Topic" form (authenticated): title, question, 2–4 option strings stored as JSON array.
- Insert into `topics` and refresh the list (or optimistic add).

**Verify Checkpoint**

- [ ] Signed-in user can create a topic; it appears in the list immediately.
- [ ] Guest can view the topic list but cannot open a working create form (or submit is blocked).
- [ ] Topic row in Supabase matches form input, including `options` JSON.

---

## Step 8 — Topic detail page and voting

**Work**

- Add routing (e.g. React Router): `/topics/:id`.
- Display full question, options, and current vote counts (aggregate `votes` by `option_index`).
- Vote button per option: insert or update the user's single vote row.
- Disable voting when `is_open` is false or user is not signed in.

**Verify Checkpoint**

- [ ] Signed-in user can cast a vote; counts update on the page after vote.
- [ ] Same user changing selection updates counts (does not create a second vote row).
- [ ] Second user voting shows correct per-option totals.
- [ ] `UNIQUE (topic_id, user_id)` is never violated in the database.

---

## Step 9 — Real-time vote updates

**Work**

- Subscribe to Supabase Realtime on `votes` filtered by `topic_id`.
- On INSERT/UPDATE/DELETE, re-fetch or patch local vote tallies without full page reload.
- Unsubscribe when leaving the topic page.

**Verify Checkpoint**

- [ ] Two browser windows on the same topic: voting in window A updates counts in window B within ~1 second.
- [ ] Navigating away from the topic removes the subscription (no duplicate listeners in console).
- [ ] Realtime works for vote changes, not only initial page load.

---

## Step 10 — Comments list and form

**Work**

- On the topic detail page, show comments ordered by `created_at` (newest or oldest — pick one and stay consistent).
- Add comment form for signed-in users; insert into `comments`.
- Display author username/avatar from joined `profiles` data.

**Verify Checkpoint**

- [ ] Signed-in user can post a comment; it appears in the list with correct author and timestamp.
- [ ] Guest can read comments but cannot submit.
- [ ] Author can delete (or edit) their own comment; cannot modify others' comments.

---

## Step 11 — Real-time comments

**Work**

- Subscribe to Realtime on `comments` filtered by `topic_id`.
- Append/update/remove comments in local state on events.
- Clean up subscription on unmount.

**Verify Checkpoint**

- [ ] Two browser windows on the same topic: new comment in window A appears in window B without refresh.
- [ ] Deleted comment disappears live in both windows.
- [ ] Comment order remains consistent after live inserts.

---

## Step 12 — Profile page

**Work**

- Add `/profile` (or `/users/:id`) route.
- Load and display profile fields; allow owner to edit `display_name`, `username`, and `avatar_url`.
- Show optional list of topics created by that user.

**Verify Checkpoint**

- [ ] Owner can save profile edits; changes persist after refresh.
- [ ] Non-owner viewing another user's profile sees read-only data.
- [ ] Updated profile reflects on topic cards and comments (author display).

---

## Step 13 — UI polish and error handling

**Work**

- Add loading and empty states for lists, votes, and comments.
- Surface Supabase errors with user-friendly messages (duplicate vote, network failure).
- Basic responsive layout for mobile and desktop.
- Remove any debug logging from earlier steps.

**Verify Checkpoint**

- [ ] Slow network shows loading indicators; empty topic list shows a helpful message.
- [ ] Attempting to vote while signed out shows a clear prompt, not a silent failure.
- [ ] Layout is usable on a narrow (~375px) viewport.

---

## Step 14 — Netlify deployment

**Work**

- Connect the GitHub repo to Netlify (or use Netlify CLI).
- Set build command: `npm run build`; publish directory: `dist`.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify environment variables.
- Deploy and smoke-test the production URL.

**Verify Checkpoint**

- [ ] Production URL loads the app (not a 404).
- [ ] Auth, voting, and comments work on the deployed site (not localhost only).
- [ ] Browser devtools on production show no missing env var errors.
- [ ] `.netlify` folder and `dist` remain untracked locally.

---

## Step 15 — Final end-to-end test

**Work**

- Run through all core flows on production with two accounts and two browser profiles.
- Document any known limitations in `PLAN.md` or a brief README if needed.

**Verify Checkpoint**

- [ ] User A creates a topic; User B sees it on the home page.
- [ ] Both users vote; both see live tally updates on production.
- [ ] Both users comment; comments sync live on production.
- [ ] All Step 1–14 checkpoints still pass after final changes.

---

## Done

When every **Verify Checkpoint** above is checked, the v1 real-time polling app is complete and ready for review.
