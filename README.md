# Debate coaching marketplace (Public Forum)

A listings site where Public Forum debate coaches post profiles (price,
experience, availability) and debaters browse/filter to find a match. New
listings go into a pending queue and only become public once approved on the
/admin page. No payments are processed on the site — contact happens by
email, and coaches arrange payment themselves.

## What's scoped in this version

- **Public Forum only.** There is no format selector anywhere on the site —
  every listing is implicitly PF.
- **Experience** is one of: First-year, High schooler, or a numeric "X years"
  — chosen on the listing form, filterable and sortable on the main page.
- **Price filter** is a slider (max price), not fixed buckets.
- **Contact email** is the single contact field, shown to debaters once they
  click into a coach's listing.

## Stack

- **Next.js** (App Router, TypeScript, Tailwind) — frontend, deployed on Vercel
- **Supabase** — Postgres database holding coach listings, free tier

## Pages

- `/` — public listing page (only shows status = "published")
- `/coach/new` — public submission form (new listings land as "pending")
- `/admin` — password-gated page where you approve/reject pending listings,
  and edit or delete any listing, published or not

## IMPORTANT: if you already have a live Supabase project from an earlier version

This update changed the database structure (dropped the `formats` column,
renamed `years_experience` to `experience_years`, added `experience_level`).
If you already ran the old `schema.sql` and have a live project with real
listings in it, **do not** re-run the new `schema.sql`'s `CREATE TABLE`
statement — it will silently do nothing (`if not exists`) and your old table
will be left mismatched with this new code, causing errors.

Instead, open the Supabase SQL Editor and run the migration block found in
comments at the bottom of `supabase/schema.sql`:

```sql
alter table coaches drop column if exists formats;
alter table coaches rename column years_experience to experience_years;
alter table coaches add column if not exists experience_level text not null default 'years'
  check (experience_level in ('first_year', 'high_schooler', 'years'));
drop index if exists coaches_formats_idx;
```

If this is a brand new Supabase project with no listings yet, just run the
full `schema.sql` as normal — no migration needed.

## One-time setup (brand new project)

### 1. Create a Supabase project
1. Go to supabase.com and create a free account + new project.
2. Once it's provisioned, go to the SQL Editor and paste in the contents of
   `supabase/schema.sql`, then run it.
3. Go to Settings > API Keys and copy:
   - **Project URL** (also visible in your dashboard's address bar, right after
     `/project/`, as `https://[that-id].supabase.co`)
   - **anon / public** key (Legacy API Keys tab if you don't see it directly)
   - **service_role** key (same tab, click reveal)

### 2. Configure environment variables
Copy `.env.local.example` to `.env.local` and fill in all four values (the
three from Supabase above, plus an `ADMIN_PASSWORD` you choose yourself).

### 3. Run locally
```bash
npm install
npm run dev
```
Visit http://localhost:3000 for the public site, and http://localhost:3000/admin
to log in and manage listings.

### 4. Deploy to Vercel (free)
1. Push this project to a GitHub repository.
2. Go to vercel.com, sign in, and "Import Project" from that GitHub repo.
3. Add all four environment variables in Vercel's project settings.
4. Deploy.

## Day-to-day: managing listings after launch

Go to `yoursite.com/admin` and log in with your `ADMIN_PASSWORD`.

- **Pending review** shows new submissions — Approve or Reject each one.
- **Published** shows everything live. Click Edit on any listing to change
  any field — changes save immediately, no redeploy needed.
- **Delete** permanently removes a listing.

## Making code changes after you've launched

1. Make changes locally (`npm run dev` to preview first).
2. `git add .` / `git commit -m "..."` / `git push`
3. Vercel auto-redeploys within about a minute.
4. If a push breaks something, roll back to any previous deployment from the
   Vercel dashboard in a couple of clicks.

Content changes (listings) go through `/admin` and never need a code push.
Feature/design changes go through git push and never touch existing listings.

## Known limitations of this v1

- **Single shared admin password**, not per-user accounts.
- **No payments.** Prices are informational; coaches and debaters arrange
  payment themselves.
- **Supabase free tier pauses after 7 days of no API requests** — first load
  after a long quiet period is slightly slower while it wakes up.
