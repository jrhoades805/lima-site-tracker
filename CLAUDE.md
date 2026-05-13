# Lima One Site Tracker — Project Context

This file is read automatically by Claude Code on first run. It contains everything you need to understand the project, the user, and how to work on it effectively.

---

## Who you're working with

**Jason Rhoades** — Loan Originator at Lima One Capital, the nation's premier private lender for construction and renovation lending. Jason serves the South Shore of Massachusetts (Boston to Cape Cod) as his core market, plus broader New England and national. His focus segments are residential builders, fix-and-flip investors, ground-up construction investors, and bridge loan borrowers, typically in the $800K–$3M deal range.

He has 20+ years of background in real estate finance, lending, development, and appraisal review, including a prior valuations role at Lima One before transitioning to origination. He's newer to origination specifically and is actively rebuilding his professional network on the South Shore.

### Writing voice
Jason's content style is punchy, data-grounded, conversational, and non-prescriptive toward the builder/investor audience. Match this voice in any UI copy, error messages, marketing material, or external-facing text.

**Do not use em dashes.** Jason's natural voice does not use them. Use commas, periods, or restructured sentences instead. This rule applies to all written content produced for him, including UI copy in this app.

---

## What this app is

A mobile-first internal tool for Jason to track newly discovered construction sites and land permits, link them to builders, and manage outreach across multiple channels. Replaces a previous browser-storage prototype that didn't sync across devices.

**Architecture decisions and why:**
- **Next.js 14 + App Router on Vercel** — matches Jason's other app (trading journal). Same deployment pattern: push to GitHub, Vercel auto-deploys.
- **Supabase (Postgres + Storage)** — chosen because it was already in Jason's toolkit and he had an existing org. Free tier is fine for personal use.
- **No auth** — Jason explicitly chose URL-secrecy over passcode or full auth. The Supabase anon key is exposed in the client bundle (it's `NEXT_PUBLIC_*`), but RLS policies are permissive on purpose. Don't add auth unless he asks.
- **Mobile-first PWA** — primary use case is field visits and drive-bys. Desktop is secondary. iOS "Add to Home Screen" is the install path.

---

## Tech stack at a glance

```
Frontend:  Next.js 14 (App Router) + TypeScript + Tailwind CSS
Backend:   Supabase (Postgres + Storage bucket for photos)
Hosting:   Vercel (auto-deploy on git push to main)
Data fetching: Direct supabase-js calls from client components (no API routes)
State:     Local React state + a single useAppData hook that fetches all tables
```

No Redux, no React Query, no server actions. The app is small enough that a single top-level data hook with manual refresh on mutation is plenty.

---

## Supabase project

**Project ref:** `gmjfnlaegzqdjaqmulyn`
**URL:** `https://gmjfnlaegzqdjaqmulyn.supabase.co`
**Region:** us-east-1
**Plan:** Free tier
**Org:** Same Supabase org Jason already has.

Both env vars are in `.env.local` (already created during initial setup) and will need to be set in Vercel's project settings. See `DEPLOY.md` for the values.

### Schema (live in production already)

```sql
builders        (id, name, company, phone, email, linkedin, notes, timestamps)
properties      (id, address, town, builder_id → builders, status, notes, next_followup, timestamps)
touches         (id, property_id → properties, channel, touch_date, note, created_at)
site_visits     (id, property_id → properties, visit_date, note, photo_url, photo_path, created_at)
statuses        (id, name, sort_order)
```

- `properties.builder_id` is nullable. A site can exist without a linked builder.
- `touches` and `site_visits` cascade-delete when a property is deleted.
- `statuses.sort_order` controls pipeline display order. Default seeded statuses: Discovered → Researching → Outreach Started → In Conversation → In Pipeline → Closed → Dead.
- All tables have RLS enabled with permissive policies (`using (true)`). This is intentional — see "No auth" above.
- `builders.updated_at` and `properties.updated_at` auto-update via a trigger.
- Storage bucket `site-photos` is public-read, public-insert, public-delete. Photos are uploaded to `{property_id}/{timestamp}.{ext}`.

### Modifying the schema
Use the Supabase MCP if connected. Otherwise:
1. Write SQL migration in `supabase/migrations/` (create dir if needed)
2. Apply via Supabase Studio SQL editor at https://supabase.com/dashboard/project/gmjfnlaegzqdjaqmulyn/sql
3. Update TypeScript types in `lib/supabase.ts` to match

---

## File structure

```
app/
  layout.tsx          Root layout, PWA metadata, viewport
  page.tsx            Main app — tabs, lists, modal orchestration
  globals.css         Tailwind + iOS-specific tweaks
components/
  ui.tsx              Shared primitives: Modal, Pill, Field, buttons
  PropertyForm.tsx    Add/edit a site
  BuilderForm.tsx     Add/edit a builder
  TouchForm.tsx       Log an outreach action
  SiteVisitForm.tsx   Add visit note + photo upload
  PropertyDetail.tsx  Site detail modal (touches, visits, actions)
  BuilderDetail.tsx   Builder profile with linked sites
  StatusManager.tsx   Edit pipeline statuses
lib/
  supabase.ts         Client + TypeScript types
  hooks.ts            useAppData() — fetches everything in parallel
  helpers.ts          Channel constants, status colors, date math, followup logic
public/
  manifest.json       PWA manifest
```

### Conventions
- All components are client components (`'use client'`). The app has no server-side rendering needs; auth-less Supabase calls work fine from the client.
- Modal state is managed in `app/page.tsx` via a discriminated union (`ModalState`). To add a new modal, add a variant and handle it in the JSX.
- Mutations call Supabase directly, then trigger `refresh()` from the hook. Don't optimistic-update; the data set is small and a refetch is cheap.
- Tailwind only. No CSS modules, no styled-components.

---

## Brand and visual style

**Palette:**
- Navy `#0B2545` — primary, headers, body text
- Light blue `#5BA4D9` — accents, small captions
- Gold `#C9A227` — CTA buttons, alert highlights, the floating + button

These are wired into `tailwind.config.js` as `lima.navy`, `lima.blue`, `lima.gold`. Use those classes (e.g. `bg-lima-navy`).

**Don't reach for em dashes in UI copy.** See voice notes above.

**Fonts:** System fonts for now. Jason has a brand font (PP Mori) used in marketing assets, but it's not loaded in this app. If you ever add custom fonts, the brand font files are stored base64-encoded in `lima_fonts.txt` in his Claude Project folder (PP Mori is primary; Perfectly Nineties Italic is the accent font for small uppercase editorial labels only; do NOT use Poppins).

---

## Key product behaviors

### Pipeline statuses
The default sequence is meaningful: Discovered (just added) → Researching (looking into who owns it) → Outreach Started → In Conversation → In Pipeline (qualified opportunity) → Closed or Dead. Jason can edit, add, remove, and reorder via Status Manager. The first status in `sort_order` is the default for new sites.

### Outreach channels (fixed list)
Email, LinkedIn, Phone, Text, In-person, Drive-by. Defined as a const in `lib/helpers.ts`. If Jason wants to add channels, add to that array; no DB change needed.

### Follow-up alerts (Tasks tab)
Three categories computed client-side in `lib/helpers.ts` → `computeFollowups()`:
- **Overdue:** `next_followup` is in the past
- **Due:** `next_followup` is today or future (badges as "Due today" or "Due in Xd")
- **Cold leads:** no touches in 14+ days (cold14) or 30+ days (cold30), excluding Closed/Dead

Properties in Closed or Dead status are excluded from all followup categories.

### Site visit photos
Uploaded to Supabase Storage bucket `site-photos`, public URL stored in `site_visits.photo_url`. The capture attribute (`capture="environment"`) opens the rear camera directly on mobile. Photos are not currently resized client-side; this could become a concern at scale (hundreds of high-res photos).

---

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Requires `.env.local` with both Supabase env vars (see `DEPLOY.md`).

## Build
```bash
npm run build
```
Should pass without errors or type warnings.

---

## Deploying

Auto-deploys via Vercel on every push to `main`. To redeploy without a code change, push an empty commit:
```bash
git commit --allow-empty -m "redeploy" && git push
```

Environment variables live in Vercel project settings, not in the repo. See `DEPLOY.md` for the full deploy walkthrough.

---

## Things on the horizon (not built, but likely next)

These came up in conversation but weren't built into the v1. If Jason asks for any of these, here's the lay of the land:

1. **Bulk address paste** — for permit list dumps from town websites. Would be a new modal that accepts pasted text, parses one address per line, creates properties in a single insert batch.
2. **CSV export** — pull all data out to share with CMO or back up. Would query Supabase for all tables, build CSVs client-side, trigger a download.
3. **Map view** — show all sites on a Mapbox or Google Maps view for drive-by route planning. Requires geocoding addresses (Mapbox Geocoding API works well, has a free tier).
4. **Outreach templates** — pre-fill email/LinkedIn DM copy from builder record (name, company merge tokens). Could be a separate Templates table or just hardcoded.
5. **Automated permit sourcing** — Jason flagged interest in this. Town permit data is public but scattered (each town's website). Possible approaches: ATTOM Data API, manual scraping per-town, or just leave it manual.
6. **Builder de-duplication** — if Jason starts importing builders in bulk, fuzzy-matching to detect duplicates would matter.

When picking these up, search for the bullet here and use it as the starting point for clarifying questions.

---

## Working style notes (from Jason's preferences)

- He builds strategy iteratively through questions and decisions before drafting. When a feature is ambiguous, ask 1–3 clarifying questions before writing code.
- He prefers short, decisive code reviews and iterates quickly. Don't over-explain.
- He uses `ask_user_input_v0` style tappable options when he can — Claude Code doesn't have that, so use clear numbered choice prompts instead.
- Treat him as an expert on his domain (lending, real estate) but a beginner on the tech stack. Be direct on technical recommendations; don't waffle.

---

## Memory and continuity

If this is your first time picking up the project: read this file, then `DEPLOY.md`, then run `npm install && npm run build` to confirm the environment works, then ask Jason what he wants to do. Don't reorganize things or "refactor for clarity" on the first pass — the structure is intentional and small.
