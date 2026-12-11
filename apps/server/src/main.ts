import { createApp } from './app';
import { loadConfig } from './config/app-config';

const config = loadConfig(process.env);
const app = await createApp({ config, logger: true });
await app.listen({ host: '0.0.0.0', port: config.port });
