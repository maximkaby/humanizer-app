# Detection Metrics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/v1/detect` returns four real metrics (writing style, vocabulary, sentence structure, burstiness) and the app shows them instead of the fake bars.

**Architecture:** Four pure functions in `apps/server/src/ai/metrics.ts`, clamped to `aiScore ± 25` by `computeMetrics`, added to the result in `AiService.detect`. A required `metrics` field in `@humanizer/contract`. The app reads it; Perplexity leaves the list.

**Tech Stack:** NestJS + vitest (server), TypeScript contract package, Expo app (no unit test runner: typecheck + lint).

**Spec:** `docs/superpowers/specs/2026-12-12-detection-metrics-design.md`

## Global Constraints

- English only; every metric is an integer 0–100, 100 = "looks like AI".
- No live ZeroGPT calls in tests: fixtures in `apps/server/test/fixtures/zerogpt/`.
- Project rules: array methods, never `for`/`while`; full names, never `s`/`i`/`h`/`res`; comments and commits in English.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Empty-ish text (one word, no sentence punctuation): every function returns a number in 0–100, never `NaN`. → Task 1 test `never returns NaN`.
- Text with line breaks and headings but no periods (`splitSentences` sees one sentence): burstiness falls back to 50. → Task 1 test.
- Case and punctuation: "FURTHERMORE," or "furthermore" at sentence start still counts; "landscape." with a trailing period counts as a cliché word. → Task 1 tests.
- Clamp at the edges: `aiScore` 0 or 100 never pushes a metric below 0 or above 100. → Task 1 `computeMetrics` test.
- Mock mode (no `EXPO_PUBLIC_API_URL`): the report still shows four bars. → Task 3 manual check.

---

### Task 1: Metric functions on the server

**Files:**
- Create: `apps/server/src/ai/metrics.ts`, `apps/server/src/ai/metrics.constants.ts`
- Test: `apps/server/src/ai/metrics.spec.ts`

**Interfaces:**
- Consumes: `splitSentences`, `countWords` from `apps/server/src/common/utils.ts`; `DetectionMetrics` (Task 2 adds it to the contract — define it there in this task's first step so this task compiles).
- Produces:
  - `writingStyleScore(text: string): number`
  - `vocabularyScore(text: string): number`
  - `sentenceStructureScore(text: string): number`
  - `burstinessScore(text: string): number`
  - `computeMetrics(text: string, aiScore: number): DetectionMetrics`

- [ ] **Step 1: Add the type to the contract** in `packages/contract/src/types.ts`:

```ts
/** Detailed Scores computed on our server. Each 0–100, 100 = looks like AI. */
export type DetectionMetrics = {
  writingStyle: number;
  vocabulary: number;
  sentenceStructure: number;
  burstiness: number;
};
```

- [ ] **Step 2: Write the failing tests** in `metrics.spec.ts`. `AI_TEXT` = `detectFixture.body.data.input_text`; `HUMAN_TEXT` = a hand-written paragraph of 5+ sentences with varied lengths, no stock phrases, e.g. a short story about fixing a bike.

```ts
it('scores the AI fixture high on every metric', () => {
  expect(writingStyleScore(AI_TEXT)).toBeGreaterThanOrEqual(60);
  expect(vocabularyScore(AI_TEXT)).toBeGreaterThanOrEqual(80);
  expect(sentenceStructureScore(AI_TEXT)).toBeGreaterThanOrEqual(60);
  expect(burstinessScore(AI_TEXT)).toBeGreaterThanOrEqual(60);
});
it('scores a human paragraph low', () => {
  [writingStyleScore, vocabularyScore, sentenceStructureScore, burstinessScore]
    .forEach((score) => expect(score(HUMAN_TEXT)).toBeLessThanOrEqual(40));
});
it('never returns NaN', () => {
  ['', 'Hello', 'one two three'].forEach((text) =>
    [writingStyleScore, vocabularyScore, sentenceStructureScore, burstinessScore]
      .forEach((score) => expect(Number.isInteger(score(text))).toBe(true)));
});
it('gives burstiness 50 below three sentences', () => {
  expect(burstinessScore('Line one\nLine two without periods')).toBe(50);
});
it('matches stock phrases and cliché words regardless of case and trailing punctuation', () => {
  expect(writingStyleScore('FURTHERMORE, it works.')).toBe(100);
  expect(vocabularyScore('The landscape.')).toBe(100);
});
it('clamps every metric to aiScore ± 25 and to 0–100', () => {
  expect(Object.values(computeMetrics(AI_TEXT, 20)).every((value) => value <= 45)).toBe(true);
  expect(Object.values(computeMetrics(HUMAN_TEXT, 100)).every((value) => value >= 75 && value <= 100)).toBe(true);
  expect(Object.values(computeMetrics(HUMAN_TEXT, 0)).every((value) => value >= 0 && value <= 25)).toBe(true);
});
```

- [ ] **Step 3: Run** `pnpm --filter @humanizer/server test -- metrics` → FAIL (module not found).

- [ ] **Step 4: Implement.** Constants in `metrics.constants.ts`: `AI_STOCK_PHRASES: string[]` (lowercase, ~30: "in today's", "it is important to note", "furthermore", "moreover", "ultimately", "in conclusion", "plays a crucial role", "in the realm of", "a testament to", "it's worth noting", …), `AI_CLICHE_WORDS: string[]` (lowercase, ~60: leverage/leveraging, seamless, robust, cutting-edge, landscape, delve, unprecedented, transformative, streamline, empower(s), navigate, insights, framework, innovation, embrace/embracing, unlock, evolving, …), and the thresholds named: `VOCABULARY_FULL_SHARE = 0.05`, `BURSTINESS_AI_VARIATION = 0.2`, `BURSTINESS_HUMAN_VARIATION = 0.6`, `INTRO_PHRASE_MAX_WORDS = 6`, `METRIC_MAX_DISTANCE = 25`. Formulas exactly as in the spec table. Words are compared lowercased with leading/trailing punctuation stripped. `sentenceStructureScore`: a sentence counts if a comma appears within its first `INTRO_PHRASE_MAX_WORDS` words, or its first word (lowercased) is the first word of another sentence. All results `Math.round` and clamped 0–100.

- [ ] **Step 5: Run** the same command → PASS. Adjust lists/thresholds (not the tests) if a score misses.

- [ ] **Step 6: Commit** `Server: four detection metric functions (HUM-8)`.

### Task 2: Metrics in `/v1/detect`

**Files:**
- Modify: `packages/contract/src/types.ts` (`DetectionResult`), `apps/server/src/ai/ai.service.ts:48-98`
- Test: `apps/server/src/ai/ai.service.spec.ts`, `apps/server/test/detect.e2e-spec.ts`

**Interfaces:**
- Consumes: `computeMetrics(text, aiScore)` from Task 1.
- Produces: `DetectionResult.metrics: DetectionMetrics` (required).

- [ ] **Step 1: Failing test** in `ai.service.spec.ts` under `detect`:

```ts
it('adds the four metrics, tied to the overall score', async () => {
  answer(detectData);
  const result = await service.detect(detectData.input_text!);
  expect(result.metrics).toEqual(computeMetrics(detectData.input_text!, 79));
  expect(Object.keys(result.metrics).sort()).toEqual(['burstiness', 'sentenceStructure', 'vocabulary', 'writingStyle']);
});
```

In `detect.e2e-spec.ts`, add `metrics: expect.objectContaining({ writingStyle: expect.any(Number) })` to the existing success assertion.

- [ ] **Step 2: Run** `pnpm --filter @humanizer/server test` → the new tests FAIL.
- [ ] **Step 3: Implement:** add `metrics: DetectionMetrics;` to `DetectionResult` with a one-line doc comment; in `AiService.detect` return `metrics: computeMetrics(text, aiScore)`.
- [ ] **Step 4: Run** `pnpm --filter @humanizer/server test` → PASS. Do not run typecheck from the root yet: the app breaks until Task 3.
- [ ] **Step 5: No commit yet:** the required field breaks the app's typecheck; Tasks 2 and 3 go in one commit at the end of Task 3.

### Task 3: The app shows real metrics

**Files:**
- Modify: `apps/mobile/src/features/detector/detailedScores.ts`, `apps/mobile/src/features/detector/screens/ReportScreen.tsx:34-38`, `apps/mobile/src/features/history/historySlice.ts:3,19-20`, `apps/mobile/src/features/history/mockHistory.ts`, `apps/mobile/src/lib/ai/mock.ts`

**Interfaces:**
- Consumes: `DetectionResult.metrics` (Task 2).
- Produces: `getDetailedScores(result: DetectionResult): DetailedScore[]` (four entries, in the order writingStyle, vocabulary, sentenceStructure, burstiness); `mockMetrics(aiScore: number, seed: string): DetectionMetrics` exported from `src/lib/ai/mock.ts`.

- [ ] **Step 1:** `detailedScores.ts`: `MetricKey = keyof DetectionMetrics`; drop `perplexity`, the `offset` hash, the `values` parameter and `DetailedScoreValues`; map `result.metrics` to `{ key, label, score }`. Keep the i18n key `report.scores.perplexity` (HUM-31 will use it).
- [ ] **Step 2:** `mock.ts`: `mockMetrics(aiScore, seed)` = the old hash-offset logic (aiScore ± 8, clamped 0–100), written with `Array.from`/`reduce`, full names. `mockAiClient.detect` returns `metrics: mockMetrics(aiScore, text)`.
- [ ] **Step 3:** `historySlice.ts`: remove `detailedScores` and its import. `mockHistory.ts`: `MockScan.detailedScores` → `metrics?: DetectionMetrics`; `scan()` puts `metrics ?? mockMetrics(score, id)` into `detection`; the `mock-ai` item keeps 98 / 95 / 92 / 94 (perplexity 99 dropped).
- [ ] **Step 4:** `ReportScreen.tsx`: `getDetailedScores(result)`; remove `fixedScores`.
- [ ] **Step 5: Verify** from the root: `pnpm typecheck && pnpm lint && pnpm test` → all PASS.
- [ ] **Step 6: Manual check:** with the server running and `.env.local` set, a detect from the phone shows four bars with different values; without `EXPO_PUBLIC_API_URL` the mock report still shows four bars.
- [ ] **Step 7: Commit** Task 2 and Task 3 files together: `Detailed Scores from /v1/detect, Perplexity hidden until HUM-31 (HUM-8)`; update HUM-8 in Linear (computed on the server, perplexity in HUM-31).
