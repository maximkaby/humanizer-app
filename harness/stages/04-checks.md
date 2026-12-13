# Stage 4: Checks

Run at the repo root (Turborepo runs each task in every package):

```bash
pnpm lint
pnpm typecheck
pnpm test
```

- All three must pass before Review, and lint must print no warnings. Something fails → fix the cause, run again.
- Don't silence errors (`eslint-disable`, `@ts-ignore`, `.skip`, `.only`) and don't edit lint, TS or test configs.
- Changed `package.json` in `apps/mobile` → also run `npx expo-doctor` there.
- Same check fails 3 times in a row → stop and ask the human.
