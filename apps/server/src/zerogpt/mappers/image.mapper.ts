import { verdictFromScore, type ImageDetectionResult } from '@humanizer/contract';

type LabelScore = [string, number];

/** `data` of `POST /api/image/aiImageDetect`, as recorded on 2026-12-11. */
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

const NO_METADATA = 'No Information Detected';

/** Only facts ZeroGPT returns; analysis comes from a separate call. */
export function mapImage(data: ZeroGptImageData, now: Date): ImageDetectionResult {
  const details = data.result_details;
  const aiScore = Math.round(data.result);
  const metadataLabel = Array.isArray(details.metadata) ? details.metadata[0] : details.metadata;
  const [synthIdLabel, synthIdConfidence] = details.synthid ?? ['', 0];

  return {
    aiScore,
    verdict: verdictFromScore(aiScore),
    ...(synthIdConfidence > 0 && synthIdLabel ? { watermark: { label: synthIdLabel, confidence: synthIdConfidence } } : {}),
    classifier: { aiGenerated: details.ml_model[0] === 'AI Generated', confidence: details.ml_model[1] },
    ...(details.source_model?.label ? { sourceModel: { label: details.source_model.label, confidence: details.source_model.confidence } } : {}),
    hasCameraMetadata: !!metadataLabel && metadataLabel !== NO_METADATA,
    c2pa: !details.c2pa?.status || details.c2pa.status.toLowerCase() === 'absent' ? 'absent' : 'present',
    checkedAt: now.toISOString(),
  };
}
