# Working with Claude Code on this project

Quick reference for using Claude Code as your dev partner on this app.

---

## How to start a session

In your terminal, navigate to the project folder and run Claude Code:

```bash
cd ~/code/lima-site-tracker
claude
```

Claude Code will automatically read `CLAUDE.md` and have full context. You don't need to re-explain the project.

---

## Things to ask Claude Code

### Add features
- "Add bulk paste — let me paste a list of addresses and create sites in one action"
- "Add CSV export so I can pull all my data out"
- "Add a map view of all my sites for route planning"
- "Add an estimated loan amount field to properties"
- "When I log a phone call, default the next followup to 7 days out"

### Modify behavior
- "Change the cold lead threshold from 14 days to 10 days"
- "Add 'Active Construction' as a default pipeline stage"
- "Make the floating + button bigger on mobile"
- "Show the builder's company name next to their name in the dropdown"

### Fix problems
- "The followups tab is showing properties that are closed"
- "Photos take forever to load, can we resize them on upload?"
- "I want to undo deleting a site"

### Investigate
- "Why is this site not showing under this builder?"
- "Show me everything in my database right now"
- "How many sites have I logged this month?"

### Database changes
- "I want to track which town inspector signed off on permits — add a field"
- "Add a deal value field to properties and show it in the list"

Claude Code can:
- Run SQL migrations against Supabase (if Supabase MCP is connected)
- Update TypeScript types
- Edit forms and detail views to match
- Commit and push the change so Vercel deploys it

---

## The deploy loop

Whenever Claude Code makes a code change:

```bash
git add -A
git commit -m "describe the change"
git push
```

Vercel sees the push and redeploys automatically (about 60 seconds). Refresh your phone and the change is live.

Claude Code can run all three commands for you. Just say "commit and push" when you're happy with a change.

---

## When things go wrong

**Build broke after a change:**
- "The build is failing, can you check the logs and fix it"

**App works locally but breaks on Vercel:**
- "It works on localhost but the live site is broken, investigate"
- 99% of the time this is an environment variable issue

**Want to roll back a bad change:**
- "Roll back the last commit, the change broke something"

**Lost data or made a mistake in the DB:**
- "Show me everything in the properties table"
- Then: "Delete the row with id X" or "Update the row..."

---

## What Claude Code should NOT do without asking

- **Add authentication.** You explicitly chose URL-secrecy. Don't let it talk you into Supabase Auth, Clerk, NextAuth, etc. unless you change your mind.
- **Refactor for "cleanliness."** The code is intentionally small and direct. Big refactors aren't an upgrade.
- **Switch frameworks.** Stay on Next.js + Supabase. Don't migrate to t3, Remix, SvelteKit, etc.
- **Add a backend API layer.** Direct Supabase calls from the client are fine.
- **Make the URL public.** Don't publish, share, or commit the URL or anon key anywhere public.

If Claude Code suggests any of these, just say "no, stick to the existing architecture" and it'll move on.

---

## Useful commands you can run yourself

```bash
# Run the app locally to test
npm run dev

# Check the build works
npm run build

# See recent commits
git log --oneline -10

# See what files have changed
git status

# Push without making any code changes (force a redeploy)
git commit --allow-empty -m "redeploy" && git push
```

---

## Working on a feature without breaking the live app

Branches let you experiment safely:

```bash
git checkout -b new-feature-name
# ... make changes, test ...
# When happy:
git push -u origin new-feature-name
```

Vercel will deploy that branch to a separate preview URL (look in the Vercel dashboard). Once you're sure it works, merge it back to main:

```bash
git checkout main
git merge new-feature-name
git push
```

Claude Code knows how to do all of this. Just say "make this change on a branch so we don't break main."
