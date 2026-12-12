// Records real ZeroGPT responses into test/fixtures/zerogpt/ so the mappers are
// tested against what the API actually returns. Costs a few cents per run.
//
//   pnpm --filter @humanizer/server exec tsx --env-file=.env scripts/record-fixtures.ts [name...]
//
// Names: detect, humanize, paraphrase, plagiarism, image. No names = all.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.ZEROGPT_BASE_URL ?? 'https://api.zerogpt.com';
const API_KEY = process.env.ZEROGPT_API_KEY;
if (!API_KEY) throw new Error('ZEROGPT_API_KEY is not set');

const outputDirectory = fileURLToPath(new URL('../test/fixtures/zerogpt/', import.meta.url));

// Written for this fixture in a deliberately "AI" register; no personal data.
const AI_TEXT =
  'In today\'s rapidly evolving digital landscape, artificial intelligence has emerged as a transformative force that reshapes how organizations operate. ' +
  'By leveraging cutting-edge machine learning algorithms, businesses can unlock unprecedented insights and streamline complex workflows. ' +
  'Furthermore, it is important to note that responsible adoption requires a robust framework that balances innovation with ethical considerations. ' +
  'My grandmother still keeps her recipes on index cards in a shoebox, and nobody is allowed to touch them. ' +
  'Ultimately, embracing these technologies empowers teams to navigate challenges and seize new opportunities in a seamless manner.';

// Public domain (Gettysburg Address), so the plagiarism check has matches.
const PUBLIC_TEXT =
  'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal. ' +
  'Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. ' +
  'We are met on a great battle-field of that war. We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live.';

/** Drops query strings (signed URLs expire and carry tokens) and redacts credentials in text. */
function scrub(value: unknown): unknown {
  if (typeof value === 'string' && /^https?:\/\//.test(value)) return value.split('?')[0];
  // Upstream error messages can carry the vendor's own credentials in URLs.
  if (typeof value === 'string') return value.replace(/([?&](?:u|k|key|apikey|token)=)[^&\s)"']+/gi, '$1<redacted>');
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entryValue]) => [key, scrub(entryValue)]));
  }
  return value;
}

async function call(name: string, path: string, body: BodyInit, json: boolean) {
  const started = Date.now();
  const response = await fetch(BASE_URL + path, {
    method: 'POST',
    headers: { ApiKey: API_KEY!, ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body,
    signal: AbortSignal.timeout(180_000),
  });
  const text = await response.text();
  let parsed: unknown = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    // keep the raw text: a non-JSON answer is a finding too
  }
  const record = { request: { path }, status: response.status, elapsedMilliseconds: Date.now() - started, body: scrub(parsed) };
  await writeFile(outputDirectory + `${name}.json`, JSON.stringify(record, null, 2) + '\n');
  console.log(name, response.status, `${record.elapsedMilliseconds} ms`, typeof parsed === 'string' ? text.slice(0, 200) : '');
}

const jobs: Record<string, () => Promise<void>> = {
  detect: () => call('detect', '/api/detect/detectText', JSON.stringify({ input_text: AI_TEXT }), true),
  humanize: () =>
    call(
      'humanize',
      '/api/transform/humanize',
      JSON.stringify({
        string: AI_TEXT,
        skipRealtime: 1,
        humanizerReadability: 'University',
        humanizerPurpose: 'General Writing',
        humanizerStrength: 'Balanced',
        humanizerModel: 'v11sr',
      }),
      true,
    ),
  paraphrase: () =>
    call('paraphrase', process.env.PARAPHRASE_PATH ?? '/api/transform/paraphrase', JSON.stringify({ string: AI_TEXT, skipRealtime: 1, tone: 'Standard' }), true),
  plagiarism: () => call('plagiarism', '/api/detect/textPlagiarism', JSON.stringify({ input_text: PUBLIC_TEXT }), true),
  image: async () => {
    const path = process.env.IMAGE_PATH;
    if (!path) throw new Error('Set IMAGE_PATH to an image file');
    const form = new FormData();
    form.append('file', new Blob([await readFile(path)], { type: 'image/png' }), 'image.png');
    await call('image', '/api/image/aiImageDetect', form, false);
  },
};

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(jobs);
// One call at a time: they are paid, and the log stays in order.
await names.reduce(
  (previous, name) =>
    previous.then(() => jobs[name]!().catch((error: Error) => console.error(name, 'failed:', error.message))),
  Promise.resolve(),
);
