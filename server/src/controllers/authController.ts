import axios from 'axios'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import type { NextFunction, Request, Response } from 'express'
import jwt, { type SignOptions } from 'jsonwebtoken'
import mongoose from 'mongoose'
import { env } from '../config/env.js'
import { HealthProfileModel } from '../models/HealthProfile.js'
import { UserModel } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { loginSchema, registerSchema } from '../validators/schemas.js'

const BCRYPT_ROUNDS = 12
const DEMO_EMAIL = 'demo@nutrilens.ai'
const DEMO_PASSWORD = 'Password123'
const DEMO_NAME = 'Ananya Sharma'

const devInMemoryUsers = new Map<
  string,
  { id: string; name: string; email: string; password: string }
>([
  [
    DEMO_EMAIL,
    {
      id: 'demo-user-ananya',
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    },
  ],
])

function signAccessToken(userId: string, email: string): string {
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  }
  return jwt.sign({ sub: userId, email }, env.jwtSecret, options)
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body)
    const normalizedEmail = parsed.email.toLowerCase()

    if (mongoose.connection.readyState !== 1 && env.nodeEnv !== 'production') {
      if (devInMemoryUsers.has(normalizedEmail)) {
        throw new AppError(
          409,
          'EMAIL_EXISTS',
          'An account with this email already exists.',
        )
      }
      const id = `dev-user-${Date.now()}`
      devInMemoryUsers.set(normalizedEmail, {
        id,
        name: parsed.name,
        email: normalizedEmail,
        password: parsed.password,
      })
      const token = signAccessToken(id, normalizedEmail)
      res.status(201).json({
        success: true,
        data: { token, user: { id, name: parsed.name, email: normalizedEmail } },
      })
      return
    }

    const existing = await UserModel.findOne({ email: normalizedEmail })
    if (existing) {
      throw new AppError(
        409,
        'EMAIL_EXISTS',
        'An account with this email already exists.',
      )
    }

    const passwordHash = await bcrypt.hash(parsed.password, BCRYPT_ROUNDS)
    const user = await UserModel.create({
      name: parsed.name,
      email: normalizedEmail,
      passwordHash,
      authProvider: 'local',
    })

    await HealthProfileModel.create({ userId: user._id })

    const token = signAccessToken(user.id, user.email)
    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body)
    const normalizedEmail = parsed.email.toLowerCase()

    if (mongoose.connection.readyState !== 1 && env.nodeEnv !== 'production') {
      const memUser = devInMemoryUsers.get(normalizedEmail)
      if (!memUser || memUser.password !== parsed.password) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
      }
      const token = signAccessToken(memUser.id, memUser.email)
      res.status(200).json({
        success: true,
        data: {
          token,
          user: { id: memUser.id, name: memUser.name, email: memUser.email },
        },
      })
      return
    }

    let user = await UserModel.findOne({ email: normalizedEmail }).select(
      '+passwordHash',
    )
    if (!user && normalizedEmail === DEMO_EMAIL && parsed.password === DEMO_PASSWORD) {
      const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS)
      user = await UserModel.create({
        name: DEMO_NAME,
        email: DEMO_EMAIL,
        passwordHash,
        authProvider: 'local',
      })
      await HealthProfileModel.create({ userId: user._id })
    }
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
    }

    if (!user.passwordHash) {
      throw new AppError(
        400,
        'GOOGLE_ACCOUNT_ONLY',
        'This account uses Google Sign-In. Please click "Continue with Google".',
      )
    }

    const matches = await bcrypt.compare(parsed.password, user.passwordHash)
    if (!matches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
    }

    const token = signAccessToken(user.id, user.email)
    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export function googleAuthStart(req: Request, res: Response): void {
  if (!env.googleClientId || !env.googleClientSecret) {
    res.redirect(
      `${env.clientAppUrl}/login?oauth_error=${encodeURIComponent(
        'Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env to complete Google Sign-In.',
      )}`,
    )
    return
  }

  const redirectTo =
    typeof req.query.redirect === 'string' && req.query.redirect.startsWith('/')
      ? req.query.redirect
      : '/dashboard'

  const stateToken = jwt.sign(
    { nonce: crypto.randomBytes(16).toString('hex'), redirectTo },
    env.jwtSecret,
    { expiresIn: '10m' },
  )

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state: stateToken,
  })

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
}

export async function googleAuthCallback(
  req: Request,
  res: Response,
): Promise<void> {
  const errorRedirect = (msg: string) => {
    res.redirect(`${env.clientAppUrl}/login?oauth_error=${encodeURIComponent(msg)}`)
  }

  try {
    if (req.query.error) {
      errorRedirect(`Google Sign-In cancelled: ${String(req.query.error)}`)
      return
    }

    const code = typeof req.query.code === 'string' ? req.query.code : ''
    const state = typeof req.query.state === 'string' ? req.query.state : ''

    if (!code || !state) {
      errorRedirect('Missing authorization code or state from Google.')
      return
    }

    let redirectTo = '/dashboard'
    try {
      const decodedState = jwt.verify(state, env.jwtSecret) as {
        redirectTo?: string
      }
      if (decodedState.redirectTo && decodedState.redirectTo.startsWith('/')) {
        redirectTo = decodedState.redirectTo
      }
    } catch {
      errorRedirect('Invalid or expired Google OAuth state. Please try again.')
      return
    }

    const tokenRes = await axios.post<{ access_token: string }>(
      'https://oauth2.googleapis.com/token',
      new URLSearchParams({
        code,
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: env.googleRedirectUri,
        grant_type: 'authorization_code',
      }).toString(),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 15000,
      },
    )

    const accessToken = tokenRes.data.access_token
    if (!accessToken) {
      errorRedirect('Failed to retrieve access token from Google.')
      return
    }

    const profileRes = await axios.get<{
      sub: string
      email: string
      email_verified?: boolean
      name?: string
      picture?: string
    }>('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 15000,
    })

    const googleUser = profileRes.data
    if (!googleUser.email || !googleUser.sub) {
      errorRedirect('Google account did not return a valid email address.')
      return
    }

    const normalizedEmail = googleUser.email.toLowerCase()
    let user = await UserModel.findOne({
      $or: [{ googleId: googleUser.sub }, { email: normalizedEmail }],
    })

    if (!user) {
      user = await UserModel.create({
        name: (googleUser.name || normalizedEmail.split('@')[0]).slice(0, 100),
        email: normalizedEmail,
        googleId: googleUser.sub,
        authProvider: 'google',
        avatarUrl: googleUser.picture,
      })
      await HealthProfileModel.create({ userId: user._id })
    } else if (!user.googleId) {
      user.googleId = googleUser.sub
      if (!user.avatarUrl && googleUser.picture) {
        user.avatarUrl = googleUser.picture
      }
      await user.save()
    }

    const jwtToken = signAccessToken(user.id, user.email)
    const userPayload = JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
    })

    const hashParams = new URLSearchParams({
      token: jwtToken,
      user: userPayload,
      redirect: redirectTo,
    })

    res.redirect(`${env.clientAppUrl}/auth/google/callback#${hashParams.toString()}`)
  } catch (err) {
    console.error('[Google OAuth Callback Error]', err)
    errorRedirect('Google Sign-In failed. Please try again.')
  }
}
