import type { RewriteInput } from '@humanizer/contract';
import { Injectable } from '@nestjs/common';

import { AiProvider, type UploadedImage } from '../ai/ai-provider';
import { mapDetect, type ZeroGptDetectData } from './mappers/detect.mapper';
import { mapImage, type ZeroGptImageData } from './mappers/image.mapper';
import { mapPlagiarism, type ZeroGptPlagiarismData } from './mappers/plagiarism.mapper';
import { humanizeRequest, mapHumanize, mapParaphrase, paraphraseRequest } from './mappers/rewrite.mapper';
import { ZeroGptClient } from './zerogpt.client';
import { ZEROGPT_PATHS, ZEROGPT_TIMEOUTS } from './zerogpt.constants';

/** AiProvider over the ZeroGPT Business API. Request/response mapping lives in ./mappers. */
@Injectable()
export class ZeroGptService implements AiProvider {
  constructor(private readonly client: ZeroGptClient) {}

  async detect(text: string) {
    const data = await this.client.postJson<ZeroGptDetectData>(ZEROGPT_PATHS.detect, { input_text: text }, ZEROGPT_TIMEOUTS.default);
    return mapDetect(data, text, new Date());
  }

  async rewrite(kind: 'humanize' | 'paraphrase', input: RewriteInput) {
    if (kind === 'humanize') {
      return mapHumanize(await this.client.postJson(ZEROGPT_PATHS.humanize, humanizeRequest(input), ZEROGPT_TIMEOUTS.rewrite));
    }
    return mapParaphrase(await this.client.postJson(ZEROGPT_PATHS.paraphrase, paraphraseRequest(input), ZEROGPT_TIMEOUTS.rewrite));
  }

  async checkPlagiarism(text: string) {
    const data = await this.client.postJson<ZeroGptPlagiarismData>(
      ZEROGPT_PATHS.plagiarism,
      { input_text: text },
      ZEROGPT_TIMEOUTS.plagiarism,
    );
    return mapPlagiarism(data, text, new Date());
  }

  async detectImage(file: UploadedImage) {
    const form = new FormData();
    form.append('file', new Blob([new Uint8Array(file.data)], { type: file.mimeType }), file.filename);
    const data = await this.client.postForm<ZeroGptImageData>(ZEROGPT_PATHS.image, form, ZEROGPT_TIMEOUTS.image);
    return mapImage(data, new Date());
  }
}
