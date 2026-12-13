# Frontend (`apps/mobile`)

Rules for the Expo app only. Backend rules come later.

## Structure (`apps/mobile/src`)

| Folder / file | What goes there |
|---|---|
| `app/` | Expo Router routes only. Thin files that re-export a screen from a feature |
| `features/<name>/screens/` | the feature's screens |
| `features/<name>/components/` | components used only by this feature |
| `features/<name>/hooks/` | hooks used only by this feature |
| `features/<name>/<name>Slice.ts` | Redux Toolkit slice; register its reducer in `store/index.ts` |
| `components/`, `components/ui/` | shared components (see `docs/DESIGN.md`) |
| `hooks/` | shared hooks |
| `lib/` | shared utilities; `lib/ai` is the only place that talks to the server |
| `lib/i18n/locales/` | `en.ts`, `ru.ts` |
| `store/` | the store; use `useAppSelector` / `useAppDispatch` |
| `constants/theme.ts` | colors, spacing, type tokens |

- Feature-specific code stays inside the feature; shared code goes to the root folders.
- Screens call the server only through `ai` from `@/lib/ai`, never `fetch` directly.
- New features go into new functions and files. Don't rewrite existing working code to hook in new behavior unless asked.

## UI

- Follow `docs/DESIGN.md` and reuse `apps/mobile/src/components/ui/`.
- New UI text goes to `lib/i18n/locales/en.ts` and `ru.ts` (see the plan's Translations section), never hard-coded.
- New package → `npx expo install <package>`, never a plain `pnpm add`.
