# Detection metrics on the server

Date: 2026-12-12. Linear: HUM-8 (changes where it is computed), related HUM-31.

## Intent

The "Detailed Scores" block on the detector report is fake today: `getDetailedScores`
(`apps/mobile/src/features/detector/detailedScores.ts`) adds a hash offset of −8…+8 to the
overall score, so at 100% AI every bar shows 100%. ZeroGPT does not return these metrics.
We compute four of them ourselves, as simply as possible.

## Decisions (the user's)

- Four metrics: writing style, vocabulary, sentence structure, burstiness.
- Computed **on the server** inside `POST /v1/detect`, not in the app.
- As simple as possible: four pure functions, plain number fields in the response.
- No tap-to-highlight for now (HUM-8 mentions it; later, if wanted).

## Approaches considered

1. In the app, on the device (HUM-8 as written): free, but formulas and word lists ship with the app.
2. **On the server, in `/v1/detect` (chosen):** free, tunable without a store release, one place.
3. Server plus phrase positions for highlighting: twice the work; postponed.

## Design

**Contract** (`packages/contract`): `DetectionResult.metrics: DetectionMetrics`,
`DetectionMetrics = { writingStyle, vocabulary, sentenceStructure, burstiness }`, each an integer
0–100 where 100 means "looks like AI". Required: history is not persisted (Redux only, no storage),
so there are no old saved results without it.

**Server** (`apps/server/src/ai/metrics.ts`, word lists in `metrics.constants.ts`): four pure
functions over the text, English only, and `computeMetrics(text, aiScore)` that `AiService.detect` adds to
its result. No extra ZeroGPT calls.

| Metric | Formula (starting point, tuned on fixtures) |
|---|---|
| `writingStyle` | AI stock phrases ("In today's", "it is important to note", "Furthermore", "Ultimately", "plays a crucial role", …) found, per sentence: `min(100, hits / sentences × 100)` |
| `vocabulary` | share of AI cliché words (leverage, seamless, robust, cutting-edge, landscape, delve, unprecedented, …) among all words: 0% → 0, 5% and more → 100 |
| `sentenceStructure` | share of sentences that open with an introductory phrase ending in a comma within the first 6 words, or with the same first word as another sentence |
| `burstiness` | coefficient of variation of sentence length in words: 0.2 or less → 100, 0.6 or more → 0, linear between; fewer than 3 sentences → 50 (neutral) |

**Tied to the overall score** (HUM-8's "must not contradict" rule): each metric is placed in a
window of ±8 around `aiScore`, cut at 0 and 100 (at 100% it is 92–100). Inside the
window raw values keep their order; a stable per-metric offset of ±2 (hashed from the text) spreads
equal raw values apart, like the bars in the ZeroGPT app. A hard clamp was tried first and pinned
every bar to the same bound whenever the heuristics disagreed with ZeroGPT.

**Sentences**: text is also cut at line breaks and bullet markers (–, •, -) are removed, so headings
and list items are not glued into one long sentence. Lines under 4 words are headings: structure
and burstiness skip them.

**App**:
- `getDetailedScores(result)` reads `result.metrics`.
- Perplexity (added later, the user's call): a placeholder until HUM-31, a stable pseudo-random
  value from a hash of the text, placed in the same window. Same text, same value.
- `HistoryItem.detailedScores` goes away: the metrics live inside the saved `detection`.
  The mock history item moves its values there.
- The mock client returns made-up metrics (it has to: the field is required).

**Tests**: unit tests per function (AI text from `test/fixtures/zerogpt/detect.json` scores high,
a few hand-written human paragraphs score low, edge cases: one sentence, empty word lists hit);
`AiService.detect` returns `metrics`. No live ZeroGPT calls.

## Left to the builder

Exact phrase and word lists, the regexes, and small threshold tweaks after running on the test texts.
