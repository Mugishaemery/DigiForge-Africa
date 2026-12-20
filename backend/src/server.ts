import { connectDatabase } from './config/database';
import { env } from './config/environment';
import { createApp } from './app';

async function main() {
  await connectDatabase();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[api] DigiForge API running on http://localhost:${env.port}/api`);
    console.log(`[api] AI coach mode: ${env.anthropicApiKey ? 'external AI API' : 'rule-based fallback (no API key)'}`);
  });
}

main().catch((err) => {
  console.error('[api] failed to start:', err.message);
  process.exit(1);
});
