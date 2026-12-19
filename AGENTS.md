# AGENTS.md

Read `AGENT-BRIEF.md` before changing anything, and `DESIGN-LAW.md` before
touching a template. Those two files are the rules for every agent working on
this repo (Claude Code, ChatGPT/Codex, or anyone else); this file only points
at them.

Three rules worth repeating here because breaking them costs money at once:

1. A push to `main` is live on https://webuy.ad in about 30 seconds (the
   `sync-finished-copy` job in `.github/workflows/deploy.yml`). Work on a
   branch; merge to `main` only when the change is checked.
2. `netlify/lib/plans.mjs` is the enforced truth for plans, limits and AI
   credits. The browser's `PLANS` copy is display only.
3. Throwaway harnesses and screenshots go in a `scratch_*/` or `.shot/`
   folder, which git ignores. Never commit them.

Before starting, pull: two agents may be working on this repo, so begin from
the latest `main` and keep each change small and in one commit.
