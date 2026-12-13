import { Logger } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import detectFixture from '../../test/fixtures/zerogpt/detect.json';
import upstreamError from '../../test/fixtures/zerogpt/plagiarism-upstream-error.json';
import { ZeroGptClient } from './zerogpt.client';

type FetchArgs = Parameters<typeof fetch>;

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));

const providerError = expect.objectContaining({ status: 502, code: 'provider_error' });

describe('ZeroGptClient', () => {
  let client: ZeroGptClient;
  let fetchMock: ReturnType<typeof vi.fn<(...args: FetchArgs) => Promise<Response>>>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          ignoreEnvFile: true,
          load: [() => ({ zerogptBaseUrl: 'https://zerogpt.test', zerogptApiKey: 'k' })],
        }),
      ],
      providers: [ZeroGptClient],
    })
      .setLogger({ log() {}, error() {}, warn() {} })
      .compile();
    client = moduleRef.get(ZeroGptClient);
    fetchMock = vi.fn<(...args: FetchArgs) => Promise<Response>>();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns data from a success envelope and sends the ApiKey header', async () => {
    fetchMock.mockImplementation(() => json(detectFixture.body));
    const data = await client.postJson('/api/detect/detectText', { input_text: 'x' }, 1000);
    expect(data).toEqual(detectFixture.body.data);
    expect(fetchMock.mock.calls[0]![0]).toBe('https://zerogpt.test/api/detect/detectText');
    expect(new Headers(fetchMock.mock.calls[0]![1]!.headers).get('ApiKey')).toBe('k');
  });

  it('turns success: false (HTTP 200) into a 502 without leaking the upstream message', async () => {
    fetchMock.mockImplementation(() => json(upstreamError.body));
    const promise = client.postJson('/x', {}, 1000);
    await expect(promise).rejects.toEqual(providerError);
    await expect(promise).rejects.not.toHaveProperty('message', expect.stringContaining('copyscape'));
  });

  it('turns an HTTP error into a 502', async () => {
    fetchMock.mockImplementation(() => json({ detail: 'nope' }, 500));
    await expect(client.postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('turns a non-JSON answer into a 502', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('<html>bad gateway</html>')));
    await expect(client.postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('turns a network error into a 502', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError('fetch failed')));
    await expect(client.postJson('/x', {}, 1000)).rejects.toEqual(providerError);
  });

  it('gives up after the timeout', async () => {
    fetchMock.mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal!.reason));
        }),
    );
    await expect(client.postJson('/x', {}, 10)).rejects.toEqual(providerError);
  });

  it('posts multipart forms without forcing a JSON content type', async () => {
    fetchMock.mockImplementation(() => json({ success: true, code: 200, message: '', data: { ok: 1 } }));
    const form = new FormData();
    form.append('file', new Blob(['x']), 'a.png');
    await expect(client.postForm('/img', form, 1000)).resolves.toEqual({ ok: 1 });
    expect(new Headers(fetchMock.mock.calls[0]![1]!.headers).get('content-type')).toBeNull();
    expect(fetchMock.mock.calls[0]![1]!.body).toBe(form);
  });

  describe('with LOG_ZEROGPT_RESPONSES', () => {
    it('logs each answer it gets, for local debugging', async () => {
      const moduleRef = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            ignoreEnvFile: true,
            load: [() => ({ zerogptBaseUrl: 'https://zerogpt.test', zerogptApiKey: 'k', logZeroGptResponses: true })],
          }),
        ],
        providers: [ZeroGptClient],
      }).compile();
      const loggingClient = moduleRef.get(ZeroGptClient);
      const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
      fetchMock.mockImplementation(() => json(detectFixture.body));
      await loggingClient.postJson('/api/detect/detectText', { input_text: 'x' }, 1000);
      expect(log).toHaveBeenCalledWith(expect.objectContaining({ path: '/api/detect/detectText', data: detectFixture.body.data }));
      log.mockRestore();
    });

    it('logs nothing by default', async () => {
      const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
      fetchMock.mockImplementation(() => json(detectFixture.body));
      await client.postJson('/api/detect/detectText', { input_text: 'x' }, 1000);
      expect(log).not.toHaveBeenCalled();
      log.mockRestore();
    });
  });
});
