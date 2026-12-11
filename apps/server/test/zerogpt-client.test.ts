import { describe, expect, it } from 'vitest';

import { createZeroGptClient } from '../src/providers/zerogpt/client';
import detectFixture from './fixtures/zerogpt/detect.json';
import upstreamError from './fixtures/zerogpt/plagiarism-upstream-error.json';

type FetchArgs = Parameters<typeof fetch>;

function fakeFetch(respond: (...args: FetchArgs) => Promise<Response>) {
  const calls: FetchArgs[] = [];
  const fetchFn = ((...args: FetchArgs) => {
    calls.push(args);
    return respond(...args);
  }) as typeof fetch;
  return { fetchFn, calls };
}

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

const client = (fetchFn: typeof fetch) =>
  createZeroGptClient({ baseUrl: 'https://zerogpt.test', apiKey: 'k', fetch: fetchFn });

const providerError = expect.objectContaining({ status: 502, code: 'provider_error' });

describe('ZeroGPT client', () => {
  it('returns data from a success envelope and sends the ApiKey header', async () => {
    const { fetchFn, calls } = fakeFetch(() => json(detectFixture.body));
    const data = await client(fetchFn).postJson('/api/detect/detectText', { input_text: 'x' }, 1000);
    expect(data).toEqual(detectFixture.body.data);
    expect(calls[0]![0]).toBe('https://zerogpt.test/api/detect/detectText');
    expect(new Headers(calls[0]![1]!.headers).get('ApiKey')).toBe('k');
  });

  it('turns success: false (HTTP 200) into a 502 without leaking the upstream message', async () => {
    const { fetchFn } = fakeFetch(() => json(upstreamError.body));
    const promise = client(fetchFn).postJson('/x', {}, 1000);
    await expect(promise).rejects.toEqual(providerError);
    await expect(promise).rejects.not.toHaveProperty('message', expect.stringContaining('copyscape'));
  });

  it('turns an HTTP error into a 502', async () => {
    const { fetchFn } = fakeFetch(() => json({ detail: 'nope' }, 500));
    await expect(client(fetchFn).postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('turns a non-JSON answer into a 502', async () => {
    const { fetchFn } = fakeFetch(() => Promise.resolve(new Response('<html>bad gateway</html>')));
    await expect(client(fetchFn).postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('turns a network error into a 502', async () => {
    const { fetchFn } = fakeFetch(() => Promise.reject(new TypeError('fetch failed')));
    await expect(client(fetchFn).postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('gives up after the timeout', async () => {
    const { fetchFn } = fakeFetch(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal!.reason));
        }),
    );
    await expect(client(fetchFn).postJson('/x', {}, 10)).rejects.toEqual(providerError);
  });

  it('posts multipart forms without forcing a JSON content type', async () => {
    const { fetchFn, calls } = fakeFetch(() => json({ success: true, code: 200, message: '', data: { ok: 1 } }));
    const form = new FormData();
    form.append('file', new Blob(['x']), 'a.png');
    await expect(client(fetchFn).postForm('/img', form, 1000)).resolves.toEqual({ ok: 1 });
    expect(new Headers(calls[0]![1]!.headers).get('content-type')).toBeNull();
    expect(calls[0]![1]!.body).toBe(form);
  });
});
