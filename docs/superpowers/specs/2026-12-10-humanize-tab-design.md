# Humanize tab (HUM-9)

Date: 2026-12-10. Status: approved.

## Intent

Rebuild the Humanize tab in the Native Glass style, following the ZeroGPT app recording: one tab with a Humanize / Paraphrase switch, a text field, a writing level and the result on the same screen. Mockups: canvas https://claude.ai/artifact/DjDnFe6kGqnVR4si9bhUD3, artboards "A · Humanize tab" and "A · Humanize result".

## Approaches

- **A. Result on the same tab, below the input** — chosen. This matches the recording. There are no extra navigation steps, and HUM-10 (diff highlight, "check with detector") fits under the result.
- B. Separate result screen, like the detector report. Rejected because the recording keeps the result inline.

## Design

- Header: `TabScreen` (app title, History, Settings).
- Capsule `SegmentedControl` (shared, `src/components/ui/`) for Humanize / Paraphrase: `track` background, sliding `thumb` capsule. It replaced the native `@expo/ui` picker because the native one is not a capsule before iOS 26. Switching modes clears the result and keeps the text.
- Input block like the Text tab: label, field, counter "N words · N chars", clear ✕, Paste. Limit is 10,000 chars.
- WRITING LEVEL section: one row of capsules with horizontal scroll. The levels are High School, College, Doctorate, Journalist and Marketing, and all of them are free. The selected capsule is `accent` with white text; the others are `surface`. Below the row, one `textSecondary` line describes the selected level. The default is College. The section sits **before** the button. Hints:
  - High School: "Plainer words, shorter sentences"
  - College: "Fuller sentences, academic register"
  - Doctorate: "Scholarly tone, precise terminology"
  - Journalist: "Clear, fact-first news style"
  - Marketing: "Persuasive, energetic copy"
- Primary capsule button "Humanize" / "Paraphrase". It is inactive without text and shows a spinner while loading.
- Result: SectionHeader HUMANIZED / PARAPHRASED, a white block with selectable text, then two `surface` capsules, Copy and Share (system share sheet).
- History: on success, save an item with tool `humanizer` / `paraphraser`.

## API contract

- `humanize({ text, readability })` and `paraphrase({ text, readability })`, where `readability: 'highSchool' | 'college' | 'doctorate' | 'journalist' | 'marketing'`. These map to the Undetectable / ZeroGPT values High School, University, Doctorate, Journalist and Marketing on the server; the list is to be confirmed in HUM-15. The mock returns different text per level.
- Tone and output language are removed from the contract and the UI (not in the recording). `LanguageSelect`, `ToolScreen`, `TextInputCard` and `ResultCard` are deleted if nothing else uses them.

## Non-goals

- Diff highlight and "check with detector" (HUM-10).
- Real server calls.

## Builder's calls

- Component split inside `src/features/humanizer/components/`.
- Exact i18n keys (en + ru both required).
