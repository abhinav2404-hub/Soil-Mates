import fs from 'node:fs';
import path from 'node:path';

const isProd = process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start';
const compiledServerPath = path.resolve(process.cwd(), 'dist-server/server.mjs');
const hasCompiledServer = fs.existsSync(compiledServerPath);

async function main() {
  if (isProd && hasCompiledServer) {
    await import('./dist-server/server.mjs');
    return;
  }

  try {
    const tsxApi = await import('tsx/esm/api');
    tsxApi.register();
    await import('./server/bootstrap.ts');
  } catch (err) {
    if (hasCompiledServer) {
      await import('./dist-server/server.mjs');
    } else {
      console.error('[Soil Mates Platform] Failed to bootstrap server:', err);
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('[Soil Mates Platform] Fatal startup error:', err);
  process.exit(1);
});
