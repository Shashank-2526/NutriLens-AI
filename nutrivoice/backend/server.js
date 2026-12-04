import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

import voiceRoutes from './routes/voiceRoutes.js';
import agentRoutes from './routes/agentRoutes.js';
import { FoodItem } from './models/FoodItem.js';

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'nutrivoice-voice-agent',
    timestamp: new Date().toISOString(),
    llmProvider: env.llmProvider,
    llmModel: env.llmModel,
    llmConfigured: env.llmProvider === 'ollama' || Boolean(env.llmApiKey && !env.llmApiKey.startsWith('your_')),
    localWhisperEnabled: env.localWhisperEnabled,
  });
});

app.get('/api/foods/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const filter = q
      ? {
          $or: [
            { name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
            { aliases: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
          ],
        }
      : {};
    const foods = await FoodItem.find(filter).limit(20).lean();
    res.json({ foods });
  } catch (err) {
    next(err);
  }
});

app.use('/api/voice', voiceRoutes);
app.use('/api/agent', agentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDB();
  server.listen(env.port, () => {
    logger.info(`NutriVoice Voice Agent backend listening on http://localhost:${env.port} (${env.llmProvider}/${env.llmModel})`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  start().catch((err) => {
    logger.error('Failed to start server', { message: err.message });
    process.exit(1);
  });
}

export { app, server };
