import { buildApp } from './app';
import { loadConfig } from './config';
import { ApiError } from './errors';
import type { Provider } from './providers/types';

const config = loadConfig(process.env);

// Replaced by the ZeroGPT provider in the next commits.
const notReady = async (): Promise<never> => {
  throw new ApiError(501, 'not_implemented', 'Not available yet.');
};
const provider: Provider = { detect: notReady, rewrite: notReady, checkPlagiarism: notReady, detectImage: notReady };

const app = buildApp({ config, provider, logger: true });
await app.listen({ host: '0.0.0.0', port: config.port });
