# Deployment Guide

First-time setup for getting this app running locally and deployed to Vercel. Follow in order.

---

## What you need before starting

1. **A computer with these installed:**
   - Node.js 18 or newer ([download](https://nodejs.org/))
   - Git ([download](https://git-scm.com/))
   - A terminal app (Terminal on Mac, or whatever you use on Windows)
2. **Accounts (free):**
   - GitHub ([sign up](https://github.com/join))
   - Vercel ([sign up](https://vercel.com/signup), use "Continue with GitHub")
3. **Claude Code installed.** If you're reading this from Claude Code already, you're set. If not, install instructions: [docs.claude.com/claude-code](https://docs.claude.com/claude-code).

If any of those aren't ready, get them installed first. The whole deploy takes ~10 minutes once they are.

---

## Your Supabase credentials

These are already set up. You'll need them in two places (locally and in Vercel).

```
NEXT_PUBLIC_SUPABASE_URL=https://gmjfnlaegzqdjaqmulyn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_qfzudjUB9QILVYuxx2hbxA_pRdOD_8O
```

Supabase project dashboard: https://supabase.com/dashboard/project/gmjfnlaegzqdjaqmulyn

---

## Step 1: Unzip and verify locally

Unzip the project somewhere you'll remember. A folder like `~/code/lima-site-tracker` works well.

Open your terminal, navigate into the unzipped folder:

```bash
cd ~/code/lima-site-tracker
```

Create the local environment file. Copy and paste this whole block into your terminal:

```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://gmjfnlaegzqdjaqmulyn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_qfzudjUB9QILVYuxx2hbxA_pRdOD_8O
EOF
```

Install dependencies and verify the build works:

```bash
npm install
npm run build
```

If the build succeeds, run it locally to confirm:

```bash
npm run dev
```

Open http://localhost:3000 in your browser. You should see the Lima One Site Tracker. Hit Ctrl+C in the terminal to stop it when you're done.

**If the build fails:** ask Claude Code "the npm run build is failing, can you investigate" and paste the error.

---

## Step 2: Push to GitHub

You're going to put this code on GitHub so Vercel can pull from it.

**2a. Create the GitHub repo (in your browser):**
- Go to https://github.com/new
- Repository name: `lima-site-tracker`
- Set it to **Private** (important — your credentials are in commit history if you're not careful, and the URL is meant to be secret anyway)
- Do NOT check "Add a README", "Add .gitignore", or "Choose a license" (the project already has these)
- Click "Create repository"

GitHub will show you a page with setup instructions. Ignore those — use the commands below instead.

**2b. Push the code (in your terminal, still in the project folder):**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/lima-site-tracker.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your actual GitHub username. The URL is shown at the top of the GitHub repo page if you forget.

**The first `git push` may ask you to log in.** Two options:
- Easy: install GitHub CLI (`brew install gh` on Mac), run `gh auth login`, follow prompts
- Manual: Generate a Personal Access Token at https://github.com/settings/tokens, use it as your password when prompted

After push completes, refresh your GitHub repo page. You should see all the files.

---

## Step 3: Deploy to Vercel

**3a. Import the repo:**
- Go to https://vercel.com/new
- Click "Import" next to `lima-site-tracker`
- If you don't see it, click "Adjust GitHub App Permissions" and grant Vercel access to the repo

**3b. Configure environment variables BEFORE clicking Deploy:**
- Expand the "Environment Variables" section
- Add the first variable:
  - Key: `NEXT_PUBLIC_SUPABASE_URL`
  - Value: `https://gmjfnlaegzqdjaqmulyn.supabase.co`
- Click "Add Another"
- Add the second variable:
  - Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Value: `sb_publishable_qfzudjUB9QILVYuxx2hbxA_pRdOD_8O`

**3c. Click "Deploy".** Takes about 60 seconds.

When it finishes, you'll get a URL like `lima-site-tracker-abc123.vercel.app`. Click it.

---

## Step 4: Install on your phone

Open your Vercel URL on your phone:

**iPhone (Safari):**
1. Open the URL in Safari (not Chrome — Safari is the one that supports PWA install on iOS)
2. Tap the Share icon (square with arrow at the bottom)
3. Scroll down, tap "Add to Home Screen"
4. Name it "Site Tracker", tap Add

**Android (Chrome):**
1. Open the URL in Chrome
2. Tap the menu (three dots, top right)
3. Tap "Install app" or "Add to Home Screen"

You'll get an icon on your home screen that opens the app fullscreen, no browser chrome. Same data as desktop.

---

## Step 5: Bookmark it on desktop

On your laptop, open the same Vercel URL. Bookmark it. Pin the tab if you'll be using it daily.

---

## You're done deploying

Going forward:
- **To use the app:** open the URL on phone or desktop. No more deploying needed for usage.
- **To make code changes:** edit files locally, run `git commit -am "your message" && git push`. Vercel auto-deploys in about a minute.
- **To have Claude Code make code changes:** open Claude Code in this folder. It reads `CLAUDE.md` for context and can edit, commit, and push.

---

## Common issues

**"npm: command not found"** → Node.js isn't installed. Install it from nodejs.org, then close and reopen your terminal.

**"Permission denied (publickey)" on git push** → GitHub auth issue. Either install `gh` CLI and run `gh auth login`, or set up SSH keys per [GitHub's guide](https://docs.github.com/en/authentication/connecting-to-github-with-ssh).

**The app loads but says "Couldn't load data"** → Environment variables aren't set. On Vercel: Settings → Environment Variables. Confirm both are present and exactly match the values above. After fixing, redeploy from the Deployments tab (three dots → Redeploy).

**Build fails on Vercel but works locally** → Almost always missing environment variables. See above.

**Photos won't upload** → The `site-photos` storage bucket policies got reset. Run this SQL in Supabase Studio (Dashboard → SQL Editor → New Query):
```sql
create policy "Public read site-photos"
  on storage.objects for select using (bucket_id = 'site-photos');
create policy "Anon upload site-photos"
  on storage.objects for insert with check (bucket_id = 'site-photos');
```

---

## What to do with Claude Code from here

In your project folder, run `claude` (or however you start Claude Code). It will automatically read `CLAUDE.md` and have full context on the project, the stack, the schema, and your working style.

Try asking it things like:
- "Add a bulk paste feature for permit lists"
- "Add CSV export of all sites"
- "I want to track estimated loan amount per property"
- "Why isn't this site showing up in Tasks?"

Claude Code can edit files, run the dev server to test changes, commit to git, and push to deploy — all from inside the terminal.
