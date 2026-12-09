import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  googleAuthCallback,
  googleAuthStart,
  login,
  register,
} from '../controllers/authController.js'
import { sendChatMessage } from '../controllers/chatController.js'
import {
  compareScans,
  confirmScan,
  getScan,
  lookupBarcode,
  uploadScan,
} from '../controllers/nutriScanController.js'
import {
  getProfile,
  recordBmi,
  updateProfile,
} from '../controllers/profileController.js'
import { generateRecommendations } from '../controllers/recommendationController.js'
import {
  confirmReport,
  deleteReport,
  getReport,
  renameReport,
  uploadReport,
} from '../controllers/reportController.js'
import { getTrends } from '../controllers/trackingController.js'
import {
  lookupBarcodeProduct,
  searchIndianOpenFoodFacts,
} from '../integrations/openFoodFactsClient.js'
import {
  runOllamaVisionAnalysis,
  runOllamaVoiceAgent,
  type VoiceLang,
} from '../services/voiceAgentService.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  uploadImageMiddleware,
  uploadReportMiddleware,
} from '../middleware/uploadMiddleware.js'

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
})

const aiActionLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many AI/upload requests. Please wait a few minutes.',
    },
  },
})

export const apiRouter = Router()

apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { service: 'nutrilens-server', status: 'ok' },
  })
})

apiRouter.post('/auth/register', authLimiter, register)
apiRouter.post('/auth/login', authLimiter, login)
apiRouter.get('/auth/google', authLimiter, googleAuthStart)
apiRouter.get('/auth/google/callback', googleAuthCallback)

apiRouter.get('/profile', requireAuth, getProfile)
apiRouter.put('/profile', requireAuth, updateProfile)
apiRouter.post('/health/bmi', requireAuth, recordBmi)

apiRouter.post(
  '/nutriscan/scans',
  requireAuth,
  aiActionLimiter,
  uploadImageMiddleware.single('image'),
  uploadScan,
)
apiRouter.post('/nutriscan/barcode', requireAuth, aiActionLimiter, lookupBarcode)
apiRouter.get('/nutriscan/search', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim()
    const items = await searchIndianOpenFoodFacts(q)
    res.status(200).json({ success: true, data: { items } })
  } catch (err) {
    next(err)
  }
})
apiRouter.post('/nutriscan/barcode-live', async (req, res, next) => {
  try {
    const barcode = String((req.body as { barcode?: string })?.barcode ?? '').trim()
    if (!barcode) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'barcode is required.' },
      })
      return
    }
    const product = await lookupBarcodeProduct(barcode)
    res.status(200).json({ success: true, data: product })
  } catch (err) {
    next(err)
  }
})
apiRouter.get('/nutriscan/scans/:id', requireAuth, getScan)
apiRouter.post('/nutriscan/scans/:id/confirm', requireAuth, confirmScan)
apiRouter.post('/nutriscan/compare', requireAuth, compareScans)

apiRouter.post(
  '/recommendations/generate',
  requireAuth,
  generateRecommendations,
)

apiRouter.post(
  '/reports',
  requireAuth,
  aiActionLimiter,
  uploadReportMiddleware.single('file'),
  uploadReport,
)
apiRouter.get('/reports/:id', requireAuth, getReport)
apiRouter.patch('/reports/:id', requireAuth, renameReport)
apiRouter.delete('/reports/:id', requireAuth, deleteReport)
apiRouter.post('/reports/:id/confirm', requireAuth, confirmReport)

apiRouter.post('/chat', requireAuth, aiActionLimiter, sendChatMessage)
apiRouter.get('/tracking/trends', requireAuth, getTrends)

apiRouter.post('/voice-agent/chat', async (req, res, next) => {
  try {
    const { message, language, labContext } = (req.body ?? {}) as {
      message?: string
      language?: VoiceLang
      labContext?: string
    }
    const clean = typeof message === 'string' ? message.trim() : ''
    if (!clean) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'message is required.' },
      })
      return
    }
    const result = await runOllamaVoiceAgent({
      message: clean,
      preferredLanguage: language ?? 'en',
      labContext,
    })
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
})

apiRouter.post('/voice-agent/vision', async (req, res, next) => {
  try {
    const { imageBase64, prompt, language } = (req.body ?? {}) as {
      imageBase64?: string
      prompt?: string
      language?: VoiceLang
    }
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'imageBase64 is required.' },
      })
      return
    }
    const result = await runOllamaVisionAnalysis({
      imageBase64,
      prompt,
      preferredLanguage: language ?? 'en',
    })
    res.status(200).json({ success: true, data: result })
  } catch (err) {
    next(err)
  }
})
