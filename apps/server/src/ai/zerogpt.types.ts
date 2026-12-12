// ZeroGPT's `data` objects. Another company's API: we cannot trust their shape, so every field
// is `unknown` and read with the readers in common/utils.ts. The comments say what the recorded
// answers held (test/fixtures/zerogpt/, 2026-12-11).

type ZeroGptData<Fields extends string> = { [Field in Fields]?: unknown };

/** `POST /api/detect/detectText`: `fakePercentage` 0–100, `h` the AI sentences verbatim, word counts. */
export type ZeroGptDetectData = ZeroGptData<'fakePercentage' | 'h' | 'textWords' | 'aiWords'>;

/** `POST /api/transform/humanize` */
export type ZeroGptHumanizeData = ZeroGptData<'output'>;

/** `POST /api/transform/paraphrase` */
export type ZeroGptParaphraseData = ZeroGptData<'message'>;

/**
 * `POST /api/detect/textPlagiarism` (Copyscape behind ZeroGPT). Numbers often come as strings;
 * `result` is a list of `{ url, title, wordsmatched, percentmatched }`, `globalsentences` the
 * sentences of the checked text found online.
 */
export type ZeroGptPlagiarismData = ZeroGptData<
  'querywords' | 'allwordsmatched' | 'allpercentmatched' | 'globalsentences' | 'result'
>;

/**
 * `POST /api/image/aiImageDetect`: `result` 0–100 and `result_details` with `synthid` and
 * `ml_model` as `[label, score]`, `source_model` `{ label, confidence }`, `metadata`
 * `[label, explanation]` (once a plain string), `c2pa` `{ status }`. `ml_model` came back null
 * live on 2026-12-12.
 */
export type ZeroGptImageData = ZeroGptData<'result' | 'result_details'>;
