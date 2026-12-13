// App-side half of the AI contract. The shared shapes live in @humanizer/contract;
// what stays here is the client interface and the picked-file input, which only
// make sense inside the app.
import type {
  AnalysisResult,
  DetectionResult,
  DetectionSentence,
  HumanizeInput,
  ImageDetectionResult,
  ParaphraseInput,
  PlagiarismResult,
  TextResult,
} from '@humanizer/contract';

export * from '@humanizer/contract';

/** A picked image, as the Visual tab sends it. */
export type ImageInput = {
  uri: string;
  name: string;
  mimeType?: string;
  /** Bytes */
  size?: number;
  width?: number;
  height?: number;
};

export interface AiClient {
  humanize(input: HumanizeInput): Promise<TextResult>;
  detect(input: { text: string }): Promise<DetectionResult>;
  /** In-Depth Analysis for a finished detection. */
  analyze(input: {
    text: string;
    aiScore: number;
    sentences: DetectionSentence[];
  }): Promise<AnalysisResult>;
  paraphrase(input: ParaphraseInput): Promise<TextResult>;
  detectImage(input: ImageInput): Promise<ImageDetectionResult>;
  /** In-Depth Analysis for a finished image check: a vision model looks at the image and the signals. */
  analyzeImage(input: { image: ImageInput; result: ImageDetectionResult }): Promise<AnalysisResult>;
  checkPlagiarism(input: { text: string }): Promise<PlagiarismResult>;
}
