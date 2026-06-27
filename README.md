# Debate coaching marketplace

A listings site where debate coaches post profiles (price, formats, availability)
and competitors browse/filter to find a match. New listings go into a pending
queue and only become public once approved on the /admin page. No payments are
processed on the site — contact happens by email, and coaches arrange payment
themselves.

## Stack

- **Next.js** (App Router, TypeScript, Tailwind) — frontend, deployed on Vercel
- **Supabase** — Postgres database holding coach listings, free tier

Both have generous free tiers that comfortably cover a small directory site with
light traffic.

## Pages

- `/` — public listing page (only shows status = "published")
- `/coach/new` — public submission form (new listings land as "pending")
- `/admin` — password-gated page where you approve/reject pending listings,
  and edit or delete any listing, published or not

## One-time setup

### 1. Create a Supabase project
1. Go to supabase.com and create a free account + new project.
2. Once it's provisioned, go to the SQL Editor and paste in the contents of
   `supabase/schema.sql` from this repo, then run it. This creates the `coaches`
   table with a `status` column ("pending" | "published" | "rejected") and the
   permissions so the public can only ever see "published" rows.
3. Go to Settings > API and copy three values:
   - **Project URL**
   - **anon public** key
   - **service_role** key (click "reveal" — keep this one secret, see below)

### 2. Configure environment variables
Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in all four values:
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from step 1,
  safe to expose to the browser (that's what NEXT_PUBLIC_ means).
- `SUPABASE_SERVICE_ROLE_KEY` — from step 1. This key bypasses all the public
  read restrictions, which is what lets the admin page see pending/rejected
  listings. **Never share this key, never commit it, never put it in a
  NEXT_PUBLIC_ variable.** It only runs in server-side API routes.
- `ADMIN_PASSWORD` — pick any password. This is what you type in at `/admin`
  to manage listings. It's a simple shared-secret check, not a full account
  system — appropriate for a single site owner moderating listings.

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
3. In the Vercel project's Environment Variables settings, add all four
   variables from your `.env.local`.
4. Deploy. Vercel gives you a live *.vercel.app URL immediately; attach a
   custom domain later for free (you pay the domain registrar, not Vercel).

## Day-to-day: managing listings after launch

Go to `yoursite.com/admin` and log in with your `ADMIN_PASSWORD`.

- **Pending review** section shows new submissions. Click Approve to make a
  listing public, or Reject to hide it without deleting it.
- **Published** section shows everything live on the site. Click Edit on any
  listing to change any field (price, bio, availability, etc.) — changes save
  immediately and reflect on the public site right away, no redeploy needed.
- **Delete** permanently removes a listing.

Because this all goes through the database rather than hardcoded files, you
never need to touch code or redeploy to change a listing's price, fix a typo
in someone's bio, or update their availability. The website's code only needs
to change if you want new *features* (e.g. messaging, accounts, payments) —
day-to-day content changes are entirely handled through `/admin`.

## Making code changes after you've launched

Totally normal and low-risk, as long as you follow this flow:

1. Make changes locally (`npm run dev` to preview them on your machine first).
2. Commit and push to GitHub.
3. Vercel automatically redeploys within about a minute of any push to your
   main branch — no manual redeploy step.
4. If you push a change that breaks something, Vercel keeps every previous
   deployment; you can roll back to the last working version in a couple of
   clicks from the Vercel dashboard.

The database (Supabase) and the website code (Vercel) are separate systems, so
editing one never risks the other — pushing a code change won't touch any
existing listings, and approving/editing a listing in `/admin` never requires
a code change.

## Known limitations of this v1

- **Single shared admin password**, not per-user accounts. Fine for one site
  owner; if you ever want multiple moderators with separate logins, that's a
  natural future upgrade via Supabase Auth.
- **No payments.** By design — prices are informational, and coaches/competitors
  arrange payment themselves.
- **Supabase free tier pauses after 7 days of no API requests.** If the site
  gets no traffic for a week, the database goes to sleep and the next visitor
  sees a slightly slower first load while it wakes up. Not a problem at real
  usage levels.
