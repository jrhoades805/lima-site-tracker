# Lima One Site Tracker

Internal app for Jason Rhoades to track newly discovered construction sites, land permits, and builder outreach across mobile and desktop.

---

## Start here

Pick the doc that matches what you're trying to do:

| If you want to... | Read |
|---|---|
| **Deploy this app for the first time** | [`DEPLOY.md`](./DEPLOY.md) |
| **Use Claude Code to work on this app** | [`CLAUDE_CODE_GUIDE.md`](./CLAUDE_CODE_GUIDE.md) |
| **Understand the project, schema, and design decisions** | [`CLAUDE.md`](./CLAUDE.md) |
| **Just look at what it does** | Keep reading below |

---

## What this app does

- **Sites and builders** — track newly discovered construction sites and the builders behind them. Builders and sites are linked many-to-one.
- **Outreach log** — record every touch across Email, LinkedIn, Phone, Text, In-person, and Drive-by.
- **Tasks tab** — surfaces overdue followups, due-today followups, and cold leads (14+ and 30+ days since last touch).
- **Site visits** — capture photos and observations directly from your phone camera.
- **Custom pipeline statuses** — edit, add, reorder the stages you use.
- **Mobile-first** — installs as a PWA on iOS and Android. Same data across all devices.

---

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase (Postgres + Storage)
- Deployed to Vercel, auto-deploys on push to `main`

---

## Quick local setup

```bash
npm install
echo "NEXT_PUBLIC_SUPABASE_URL=https://gmjfnlaegzqdjaqmulyn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_qfzudjUB9QILVYuxx2hbxA_pRdOD_8O" > .env.local
npm run dev
```

Open http://localhost:3000

For deploying to Vercel, see [`DEPLOY.md`](./DEPLOY.md).

---

## Security note

No auth — protected by URL obscurity. Don't post the deployed URL publicly, and keep the GitHub repo private.
