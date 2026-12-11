import { buildApp } from './app';
import { loadConfig } from './config';
import { createZeroGptProvider } from './providers/zerogpt';
import { createZeroGptClient } from './providers/zerogpt/client';

const config = loadConfig(process.env);
const app = buildApp({
  config,
  logger: true,
  provider: (log) =>
    createZeroGptProvider(createZeroGptClient({ baseUrl: config.zerogptBaseUrl, apiKey: config.zerogptApiKey, log })),
});
await app.listen({ host: '0.0.0.0', port: config.port });
