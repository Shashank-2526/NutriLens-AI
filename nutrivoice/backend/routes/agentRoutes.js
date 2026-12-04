import express from 'express';
import { z } from 'zod';
import { runVoiceNutritionAgent } from '../services/ai/agentService.js';

const router = express.Router();

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'hi', 'kn']).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      })
    )
    .optional(),
});

router.post('/chat', async (req, res, next) => {
  try {
    const data = chatSchema.parse(req.body);
    const result = await runVoiceNutritionAgent({
      message: data.message,
      preferredLanguage: data.language || 'hi',
      history: data.history || [],
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
