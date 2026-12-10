---
name: find-skills
description: Discover, search, and install specialized Claude Code skills from the Vercel skills directory (`skills.sh` / `vercel-labs/skills`) whenever a task requires new animation styles, motion graphics, Remotion effects, audio workflows, or specialized tooling.
---

# Find Skills (`vercel-labs/skills`)

When the user asks for a new visual style, complex motion graphics, Remotion templates, or specialized workflows that are not yet covered by existing local files:

1. **Search the Skills Directory:**
   Run `npx skills find <query>` (for example: `npx skills find remotion`, `npx skills find motion-graphics`, `npx skills find animation`, `npx skills find video`) to discover proven, high-install skills.
2. **Install Relevant Skills into the Project:**
   Install the best matching skill directly into the repository so it persists across sessions:
   `npx skills add <owner/repo> --skill <skill-name> -y`
   Ensure installed skills are saved inside `.claude/skills/` and committed if requested so they stay available globally in the repository.
3. **Apply & Combine with House Rules:**
   Always combine any newly discovered skill with `CLAUDE.md` (`/motion-director`), `dynamics.md`, and the fixed Kokoro voice setup (`am_michael`).
