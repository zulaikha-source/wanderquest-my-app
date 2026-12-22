import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { verifySameOriginCsrf } from './middleware/auth.ts';
import { errorHandler } from './middleware/errorHandler.ts';
import { adminRouter } from './routes/adminRoutes.ts';
import { authRouter } from './routes/authRoutes.ts';
import { destinationRouter } from './routes/destinationRoutes.ts';
import { gameRouter } from './routes/gameRoutes.ts';
import { kancilRouter } from './routes/kancilRoutes.ts';
import { shopRouter } from './routes/shopRoutes.ts';
import { stretchRouter } from './routes/stretchRoutes.ts';

export function createApp(): express.Express {
  const app = express();
  const isProd = process.env['NODE_ENV'] === 'production';

  // Trust first proxy hop (Cloud Run / reverse proxy) for rate limiting & secure cookies
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers + Content Security Policy
  app.use(
    helmet({
      frameguard: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: [
            "'self'",
            'https://aistudio.google.com',
            'https://*.google.com',
            'https://*.usercontent.goog',
          ],
          scriptSrc: isProd
            ? ["'self'"]
            : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          mediaSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: isProd ? ["'self'"] : ["'self'", 'ws:', 'wss:'],
          upgradeInsecureRequests: null,
        },
      },
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '64kb' }));

  // Defense-in-depth Origin verification for cookie-authenticated API mutations
  app.use('/api', verifySameOriginCsrf);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api', destinationRouter);
  app.use('/api', gameRouter);
  app.use('/api', kancilRouter);
  app.use('/api', shopRouter);
  app.use('/api', stretchRouter);
  app.use('/api/admin', adminRouter);

  // Unknown API route returns clean 404 JSON
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use(errorHandler);

  return app;
}
