import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import connectDB from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { setupSocketIO } from './socket/index.js';
import { logger } from './utils/logger.js';

import authRoutes from './routes/auth.js';
import githubRoutes from './routes/github.js';
import aiRoutes from './routes/ai.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();
const httpServer = createServer(app);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: 'Too many AI requests, please try again later' });

app.use('/api', limiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AI Developer Assistant API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api', dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

setupSocketIO(httpServer);

async function start() {
  await connectDB();

  httpServer.listen(config.port, () => {
    logger.info(`AI Developer Assistant API running on port ${config.port}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    logger.info(`Client URL: ${config.clientUrl}`);
  });
}

start();

export default app;
