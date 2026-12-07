import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { UPLOAD_DIR } from './utils/upload.js';
import { sanitize } from './middleware/sanitize.js';
import { csrfProtect } from './middleware/csrf.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import donationRoutes from './routes/donations.js';
import adminRoutes from './routes/admin.js';
import agentRoutes from './routes/agent.js';
import { notificationRouter, profileRouter, publicRouter } from './routes/misc.js';

const app = express();
app.set('trust proxy', 1); // behind Render/Railway proxies (correct client IP for rate limiting)

app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // allow the SPA to load /uploads images
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 60 * 1000, limit: env.NODE_ENV === 'test' ? 10000 : 300, standardHeaders: true, legacyHeaders: false }));
app.use(sanitize);

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', index: false }));
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api', csrfProtect); // all state-changing API calls need the CSRF header
app.use('/api/public', publicRouter);
app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/notifications', notificationRouter);
app.use('/api/profile', profileRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
