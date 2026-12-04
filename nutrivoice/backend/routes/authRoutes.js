import express from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { NutritionProfile } from '../models/NutritionProfile.js';
import { env } from '../config/env.js';
import { calculateBMI, calculateDailyTargets } from '../services/nutrition/calculator.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).optional(),
  consentGiven: z.boolean().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: data.password,
      preferredLanguage: data.preferredLanguage || 'en',
      consentGiven: Boolean(data.consentGiven),
      consentTimestamp: data.consentGiven ? new Date() : undefined,
    });

    const { bmi, category } = calculateBMI(68, 170);
    const dailyTargets = calculateDailyTargets({});
    await NutritionProfile.create({
      userId: user._id,
      bmi,
      bmiCategory: category,
      dailyTargets,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user || !(await user.comparePassword(data.password))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
