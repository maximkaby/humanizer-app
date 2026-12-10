# Humanize Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Humanize tab in the Native Glass style: Humanize / Paraphrase switch, input, writing level, inline result.

**Architecture:** One screen `HumanizerScreen` built from small components in `src/features/humanizer/components/`. AI calls go through `ai` (mock) with a new `readability` parameter. Old shared form components become unused and get deleted.

**Tech Stack:** Expo SDK 58, expo-router, `@expo/ui/swift-ui` (Picker, segmented style), Redux Toolkit, i18n-js.

**Spec:** `docs/superpowers/specs/2026-12-10-humanize-tab-design.md`

## Global Constraints

- iOS only. Light theme is primary, and every color comes from `Colors.*` in `src/constants/theme.ts`.
- Glass only on controls. Content sits in white `surface` blocks with radius 20 on `background`. No colored left bars.
- Every new string goes into both `src/lib/i18n/locales/en.ts` and `ru.ts`. `ru.ts` defines the `Translations` type.
- Comments and commits are in English.
- The project has no test runner (Jest is HUM-27, backlog). Verification for every task is `npx tsc --noEmit` and `npx expo lint`, both clean, plus a manual check on the simulator.

## Review Focus

- **Fast double tap on the action button.** Only one request should run, and only the newest result should show. `useAsyncAction` already ignores stale responses, and the button is disabled while loading.
- **Switching mode while a request is running.** The late result must not appear under the other mode. Call `reset()` on mode change. That bumps `requestId`, so the stale response is dropped.
- **Text over 10,000 chars, including after Paste.** The counter turns red and the button is disabled. Paste truncates to `MAX_CHARS`, as on the Text tab.
- **Whitespace-only input.** The button stays disabled (`text.trim().length === 0`).
- **Editing the text after a result is shown.** The result stays until the next run. This is acceptable and matches the recording.

---

### Task 1: API contract with `readability`

**Files:**
- Modify: `src/lib/ai/types.ts`, `src/lib/ai/mock.ts`

**Interfaces:**
- Produces: `export type Readability = 'highSchool' | 'college' | 'doctorate' | 'journalist' | 'marketing'`; `export const READABILITY_LEVELS: Readability[]` in that order; `export type RewriteInput = { text: string; readability: Readability }`; `AiClient.humanize(input: RewriteInput): Promise<TextResult>`; `AiClient.paraphrase(input: RewriteInput): Promise<TextResult>`.

- [ ] **Step 1:** In `types.ts`, add `Readability` and `RewriteInput`. Change `humanize` and `paraphrase` to take `RewriteInput`. Delete `OutputLanguage`, `OUTPUT_LANGUAGES`, `Tone` and `TONES`.
- [ ] **Step 2:** In `mock.ts`, implement `humanize` and `paraphrase` so they return visibly different text per `readability`. `highSchool` swaps long words for plain ones (`utilize→use`, `furthermore→also`, `however→but`, `significant→big`) and splits sentences at `, and` / `; `. `college` keeps the sentences and swaps plain connectors for formal ones (`but→however`, `also→moreover`). `doctorate` does the same as `college` and adds formal vocabulary (`use→employ`, `show→demonstrate`). `journalist` keeps short, plain sentences, like `highSchool`, and drops the filler phrases (`it is important to note that`). `marketing` adds energetic phrasing: it ends sentences with `!` at most once and swaps in `powerful` / `effortless` for neutral adjectives. `paraphrase` additionally reorders clauses: keep the current reverse of the sentence order, and drop the `[tone]` prefix.
- [ ] **Step 3:** Run `npx tsc --noEmit`. Expected: errors only in `HumanizerScreen.tsx` and `language-select.tsx`. Task 3 removes them.
- [ ] **Step 4:** Commit with message `Humanize API: readability level instead of tone and language`. Commit after Task 3 if tsc must be green on every commit.

### Task 2: Screen components

**Files:**
- Create: `src/features/humanizer/components/ModeSwitch.tsx`, `WritingLevelChips.tsx`, `RewriteInputCard.tsx`, `RewriteResult.tsx`
- Modify: `src/lib/i18n/locales/en.ts`, `ru.ts`

**Interfaces:**
- Consumes: `Readability` from `@/lib/ai`.
- Produces:
  - `type RewriteMode = 'humanize' | 'paraphrase'`, exported from `ModeSwitch.tsx`.
  - `ModeSwitch({ value: RewriteMode; onChange: (m: RewriteMode) => void })` uses `Host matchContents` + `Picker` with `modifiers={[pickerStyle('segmented')]}`, and `Text` children with `tag('humanize')` / `tag('paraphrase')`, imported from `@expo/ui/swift-ui` and `@expo/ui/swift-ui/modifiers`. Margins are `Spacing.lg` horizontal.
  - `WritingLevelChips({ value: Readability; onChange: (r: Readability) => void })` renders `SectionHeader` (`tools.humanizer.level`), then a horizontal `ScrollView` (`showsHorizontalScrollIndicator={false}`, `contentContainerStyle` paddingHorizontal `Spacing.lg`, gap `Spacing.sm`) of capsules, one per `READABILITY_LEVELS` entry. Each capsule is a `Pressable` with height 36, radius 18 and paddingHorizontal 14, 15/600 text, `accessibilityRole="radio"` and `accessibilityState={{ checked }}`. The selected one is `Colors.accent` with `Colors.accentText`; the rest are `Colors.surface` with `Colors.text`. Below it, an `AppText` 13 `textSecondary` hint (`marginHorizontal: 20`, `marginTop: Spacing.sm`).
  - `RewriteInputCard({ value; onChangeText; maxChars; label: string; placeholder: string; onPaste })` has the same look as `DetectorInputCard`, but the counter text is `tools.humanizer.counter` → "{{words}} words · {{chars}} chars". Reuse `countWords` (move it to `src/lib/format.ts`) and `formatNumber`.
  - `RewriteResult({ title: string; text: string })` renders `SectionHeader` + a white block (radius 20, padding 16) with `AppText selectable` 16/23, then a row of two `CapsuleButton variant="surface"` with `style={{flex:1}}`. Copy uses `expo-clipboard` and shows "Copied" with a check icon for 1.5 s. Share calls `Share.share({ message: text })` from react-native.
- [ ] **Step 1:** Add i18n keys under `tools.humanizer`, in en and ru: `modeHumanize`, `modeParaphrase`, `inputHumanize` "Text to humanize", `inputParaphrase` "Text to paraphrase", `placeholderHumanize` "Paste or type AI-written text", `placeholderParaphrase` "Paste or type the text to reword", `counter`, `level` "Writing level", and `levels.<readability>.title` / `levels.<readability>.hint` for all five levels, with the texts from the spec, `actionHumanize` "Humanize", `actionParaphrase` "Paraphrase", `resultHumanized` "Humanized", `resultParaphrased` "Paraphrased", `share` "Share".
- [ ] **Step 2:** Create the four components with the signatures above.
- [ ] **Step 3:** Run `npx tsc --noEmit`. Expected: no new errors in `src/features/humanizer/components/`.

### Task 3: HumanizerScreen and cleanup

**Files:**
- Modify: `src/features/humanizer/screens/HumanizerScreen.tsx`
- Delete: `src/components/tool-screen.tsx`, `src/components/ui/text-input-card.tsx`, `src/components/ui/result-card.tsx`, `src/components/ui/language-select.tsx`, and the unused i18n keys `common.words`, `common.outputLanguage`, `common.result`, `tools.humanizer.placeholder`, `tools.humanizer.action`, `tones`, `languages`. Keep any of these that grep still finds in use.

**Interfaces:**
- Consumes: everything from Tasks 1–2; `TabScreen`, `CapsuleButton`, `useAsyncAction`, `addHistoryItem`.

- [ ] **Step 1:** Rewrite `HumanizerScreen` with the same layout as `DetectorScreen`: `TabScreen` → `ScrollView` (`contentInsetAdjustmentBehavior="automatic"`, `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="interactive"`, `paddingBottom: Spacing.xxl`). Order: `ModeSwitch` → `RewriteInputCard` → `WritingLevelChips` → `CapsuleButton` (icon `sparkles`, `loading`, disabled when `!text.trim() || text.length > MAX_CHARS || loading`) → error text → `RewriteResult` when `data`. Set `MAX_CHARS = 10_000` and default `readability = 'college'`. Use one `useAsyncAction` per mode, or one keyed on mode. On mode change call `reset()` on both, or on the single one. On success, dispatch `addHistoryItem({ tool: mode === 'humanize' ? 'humanizer' : 'paraphraser', input: text, output: result.text })`.
- [ ] **Step 2:** Delete the files and keys listed above.
- [ ] **Step 3:** Run `npx tsc --noEmit && npx expo lint`. Expected: both clean.
- [ ] **Step 4:** Check on the simulator (`npx expo start`, iOS):
  - the segmented control switches modes and the button title follows;
  - the button is disabled with empty or whitespace input;
  - the spinner shows while loading;
  - the result appears under HUMANIZED, and Copy and Share work;
  - switching modes clears the result;
  - High School and College give different text;
  - the item appears in History.
- [ ] **Step 5:** Commit with message `Humanize tab: Native Glass, Humanize / Paraphrase, writing level (HUM-9)`.
