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
