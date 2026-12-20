import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/environment';
import { errorHandler, notFound } from './middleware/error';
import routes from './routes';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (env.isProd) app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin(origin, cb) {
        // Disallowed origins simply get no CORS headers, so browsers block them.
        cb(null, !origin || env.clientOrigins.includes(origin));
      },
    }),
  );
  app.use(compression()); // smaller responses for low-bandwidth connections
  app.use(express.json({ limit: '100kb' }));

  const limiter = (limit: number, windowMs: number) =>
    rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests. Please slow down.' } });

  app.use('/api/auth', limiter(100, 15 * 60 * 1000));
  app.use('/api/ai', limiter(30, 60 * 1000));
  app.use('/api', routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
