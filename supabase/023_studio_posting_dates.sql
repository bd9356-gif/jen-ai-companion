-- Studio posting dates (Jan 2027) — DRAFT, NOT RUN. Review first.
--
-- Two dates per recipe and per cooking question, kept PRIVATE to the Studio:
--   facebook_last_posted — the most recent Facebook post (blank = none recorded)
--   pinterest_pinned     — when it was pinned on Pinterest (blank = not recorded)
--
-- They live in their own small table (one row per recipe or question) instead of on the recipes /
-- tips tables, because the public rule on recipes lets anyone read every field of a Shared recipe.
-- Here only the signed-in owner of the row can read or change it; the public can't see it at all.
-- Nothing else reads this table: the iPhone app, Chef Jen's Kitchen, the share pages and Featured
-- are untouched, and Shared / Featured stay completely independent of these dates.
-- Informational only — no history, no scheduling. Safe to re-run.

create table if not exists public.studio_posting_dates (
  content_type          text not null check (content_type in ('recipe', 'question')),
  content_id            uuid not null,          -- personal_recipes.id or notes.id
  user_id               uuid not null default auth.uid(),
  facebook_last_posted  date,
  pinterest_pinned      date,
  updated_at            timestamptz not null default now(),
  primary key (content_type, content_id)
);

alter table public.studio_posting_dates enable row level security;

drop policy if exists "Owner manages own posting dates" on public.studio_posting_dates;
create policy "Owner manages own posting dates" on public.studio_posting_dates
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No policy for anon: the public can't read or write it.

-- Undo (only if asked): drop table public.studio_posting_dates;
