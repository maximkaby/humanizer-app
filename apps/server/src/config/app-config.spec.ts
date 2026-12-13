import { describe, expect, it } from 'vitest';

import { loadConfig } from './app-config';

const config = loadConfig({ ZEROGPT_API_KEY: 'k' });

describe('loadConfig', () => {
  it('requires the ZeroGPT key', () => {
    expect(() => loadConfig({})).toThrow();
  });

  it('fills defaults', () => {
    expect(config).toMatchObject({ port: 3000, maxTextCharacters: 10000, zerogptBaseUrl: 'https://api.zerogpt.com' });
  });
});

describe('SPAM_DOMAINS', () => {
  it('reads a comma-separated list, trimmed and lower-cased', () => {
    expect(loadConfig({ ZEROGPT_API_KEY: 'k', SPAM_DOMAINS: ' Copycat.test, ,essays.example ' }).spamDomains).toEqual([
      'copycat.test',
      'essays.example',
    ]);
  });

  it('is empty by default', () => {
    expect(config.spamDomains).toEqual([]);
  });
});

describe('LOG_ZEROGPT_RESPONSES', () => {
  it('is off unless set to true', () => {
    expect(config.logZeroGptResponses).toBe(false);
    expect(loadConfig({ ZEROGPT_API_KEY: 'k', LOG_ZEROGPT_RESPONSES: 'true' }).logZeroGptResponses).toBe(true);
  });
});
