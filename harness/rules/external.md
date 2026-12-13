# External rule libraries

Big libraries are installed as skills, not copied here: they are too large to load in every session.

| Library | How | When to use |
|---|---|---|
| Cursor `deslop` ([source](https://github.com/cursor/plugins/blob/main/cursor-team-kit/skills/deslop/SKILL.md)) | skill, installed: `.agents/skills/deslop` (symlink in `.claude/skills/`), pinned in `skills-lock.json`. Install: `npx skills add cursor/plugins --skill deslop` | Last step of Implementation: cleans AI slop from the branch diff against `main`. Edits code, keeps behavior. |
| Expo docs | `https://docs.expo.dev/versions/v<major>.0.0/` and `https://docs.expo.dev/llms.txt` (see AGENTS.md) | Any Expo, EAS or React Native API. Never from memory. |
