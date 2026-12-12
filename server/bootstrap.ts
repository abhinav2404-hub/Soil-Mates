import path from 'path';
import fs from 'fs';
import express from 'express';
import { createExpressApp } from './src/app';
import { connectDB } from './src/config/db';
import { seedDatabaseIfEmpty } from './src/services/seedService';
import { errorHandler } from './src/middleware/error';
import { registerProcessErrorHandlers, reportError } from './src/services/errorReportingService';

registerProcessErrorHandlers();

function resolveServerPort(): number {
  const portArgIndex = process.argv.indexOf('--port');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const cliPort = parseInt(process.argv[portArgIndex + 1], 10);
    if (!Number.isNaN(cliPort) && cliPort > 0) return cliPort;
  }
  const envPort = parseInt(process.env.PORT || '3000', 10);
  return !Number.isNaN(envPort) && envPort > 0 ? envPort : 3000;
}

async function startServer() {
  const PORT = resolveServerPort();
  const distPath = path.resolve(process.cwd(), 'dist');
  const hasDistFolder = fs.existsSync(distPath);
  const hasVitePkg = fs.existsSync(path.resolve(process.cwd(), 'node_modules/vite'));
  const isProd =
    process.env.NODE_ENV === 'production' ||
    process.env.npm_lifecycle_event === 'start' ||
    !hasVitePkg;

  // Initialize DB & seed data concurrently while allowing immediate port binding
  const dbInitPromise = (async () => {
    await connectDB();
    await seedDatabaseIfEmpty();
  })().catch((err) => {
    reportError(err, { source: 'process' });
    console.error('[Soil Mates Platform] Database initialization error:', err);
  });

  const app = createExpressApp(dbInitPromise);

  if (!isProd) {
    // Development mode: Dynamically import Vite only when not running in production
    console.log('[Dev Server] Mounting Vite development middlewares on port', PORT);
    let viteMiddlewares: any = null;
    const viteReadyPromise = (async () => {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          host: '0.0.0.0',
          port: PORT,
          hmr: false,
          ws: false
        },
        appType: 'spa'
      });
      viteMiddlewares = vite.middlewares;
    })();

    app.use((req, res, next) => {
      if (viteMiddlewares) {
        return viteMiddlewares(req, res, next);
      }
      viteReadyPromise
        .then(() => {
          if (viteMiddlewares) {
            viteMiddlewares(req, res, next);
          } else {
            next();
          }
        })
        .catch(next);
    });
  } else {
    // Production / Cloud Run mode: Serve pre-built static assets from dist
    console.log('[Cloud Run / Production] Serving production build from dist/ on port', PORT);
    if (hasDistFolder) {
      app.use(express.static(distPath));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
          return next();
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      console.warn('[Warning] dist/ folder not found. Run `npm run build` before starting production server.');
    }
  }

  // Fallback error handler
  app.use(errorHandler);

  // Bind immediately to 0.0.0.0:PORT so Cloud Run startup probes & dev routes respond without delay
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Soil Mates Platform] Serving full-stack app at http://0.0.0.0:${PORT}`);
    console.log(`[Soil Mates Platform] API health check live at http://0.0.0.0:${PORT}/api/health`);
  });

  await dbInitPromise;
}

startServer().catch((err) => {
  reportError(err, { source: 'process' });
  console.error('[Soil Mates Platform] Server failed to start:', err);
  process.exit(1);
});
