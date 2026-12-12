import path from 'path';
import fs from 'fs';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import diagnosisRoutes from './routes/diagnosisRoutes';
import marketRoutes from './routes/marketRoutes';
import reviewRoutes from './routes/reviewRoutes';
import adminRoutes from './routes/adminRoutes';
import errorRoutes from './routes/errorRoutes';
import { notFoundHandler, errorHandler } from './middleware/error';
import { isMongoConnected } from './config/db';

export function createExpressApp(dbReadyPromise?: Promise<void>) {
  const app = express();

  // Helmet with relaxed directives for dev iframe & assets
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: false,
      frameguard: false
    })
  );

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Health check endpoints for Cloud Run & Kubernetes probes (always respond immediately)
  const healthCheckHandler = (req: Request, res: Response) => {
    const memoryUsage = process.memoryUsage();
    res.json({
      status: 'UP',
      service: 'Soil Mates Agricultural API',
      timestamp: new Date().toISOString(),
      database: isMongoConnected ? 'connected' : 'in-memory-fallback',
      version: '1.0.0',
      uptimeSeconds: Math.floor(process.uptime()),
      memory: {
        rssMb: Math.round(memoryUsage.rss / (1024 * 1024)),
        heapUsedMb: Math.round(memoryUsage.heapUsed / (1024 * 1024)),
        heapTotalMb: Math.round(memoryUsage.heapTotal / (1024 * 1024)),
        limitMb: 1024
      }
    });
  };

  app.get('/api/health', healthCheckHandler);
  app.get('/health', healthCheckHandler);

  if (dbReadyPromise) {
    app.use('/api', async (req, res, next) => {
      if (req.path === '/health') return next();
      try {
        await dbReadyPromise;
      } catch {
        // Resilient in-memory fallback stays available even if external DB fails
      }
      next();
    });
  }

  // Dedicated direct APK download route for mobile smartphones
  app.get('/SoilMates.apk', (req: Request, res: Response, next) => {
    const apkPublicPath = path.resolve(process.cwd(), 'public/SoilMates.apk');
    const apkRootPath = path.resolve(process.cwd(), 'SoilMates.apk');
    const targetPath = fs.existsSync(apkPublicPath) ? apkPublicPath : apkRootPath;

    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="SoilMates.apk"');
      res.setHeader('X-Android-Target-SDK', '36');
      res.setHeader('X-Android-Min-SDK', '24');
      return res.sendFile(targetPath);
    }
    next();
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/diagnosis', diagnosisRoutes);
  app.use('/api/market', marketRoutes);
  app.use('/api/products', reviewRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/errors', errorRoutes);

  // 404 for unhandled API routes
  app.use('/api', notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}
