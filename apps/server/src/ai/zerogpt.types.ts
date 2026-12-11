// Shapes of ZeroGPT's `data` objects, as recorded on 2026-12-11 (test/fixtures/zerogpt/).

/** `POST /api/detect/detectText` */
export type ZeroGptDetectData = {
  fakePercentage: number;
  /** AI sentences, verbatim from the input */
  h: string[];
  /** Came back empty in every recorded call */
  sentences?: string[];
  textWords?: number;
  aiWords?: number;
  feedback?: string;
  input_text?: string;
};

/** `POST /api/transform/humanize` */
export type ZeroGptHumanizeData = { output?: unknown };

/** `POST /api/transform/paraphrase` */
export type ZeroGptParaphraseData = { message?: unknown };

type NumberLike = number | string;

/** `POST /api/detect/textPlagiarism` (Copyscape behind ZeroGPT). Numbers may come as strings. */
export type ZeroGptPlagiarismData = {
  querywords: NumberLike;
  allwordsmatched: NumberLike;
  allpercentmatched: NumberLike;
  /** Sentences of the checked text found online */
  globalsentences?: string[];
  result?: {
    url: string;
    title?: string;
    wordsmatched: NumberLike;
    percentmatched: NumberLike;
  }[];
};

type LabelScore = [string, number];

/** `POST /api/image/aiImageDetect` */
export type ZeroGptImageData = {
  result: number;
  result_details: {
    /** `["No SynthID detected", 0]` when there is none */
    synthid?: LabelScore | null;
    ml_model: LabelScore;
    source_model?: { label: string; confidence: number } | null;
    /** `[label, explanation]`; older answers had a plain string */
    metadata?: [string, string] | string | null;
    c2pa?: { issuer: string | null; status: string } | null;
  };
};
