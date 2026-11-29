import type { NextFunction, Response } from 'express'
import mongoose from 'mongoose'
import { askChatbotWithAi } from '../integrations/aiServiceClient.js'
import { ChatSessionModel } from '../models/ChatSession.js'
import { HealthProfileModel } from '../models/HealthProfile.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'
import { chatSchema } from '../validators/schemas.js'

export async function sendChatMessage(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const parsed = chatSchema.parse(req.body)

    let session =
      parsed.sessionId && mongoose.isValidObjectId(parsed.sessionId)
        ? await ChatSessionModel.findOne({ _id: parsed.sessionId, userId })
        : null

    if (!session) {
      session = await ChatSessionModel.create({
        userId,
        title: parsed.message.slice(0, 60),
        messages: [],
      })
    }

    const profile = await HealthProfileModel.findOne({ userId })
    const history = session.messages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    }))

    let aiResult
    try {
      aiResult = await askChatbotWithAi({
        message: parsed.message,
        userContext: {
          dietaryPreferences: profile?.dietaryPreferences ?? [],
          allergies: profile?.allergies ?? [],
          healthGoals: profile?.healthGoals ?? [],
        },
        history,
        allowExternalProcessing: parsed.allowExternalProcessing,
      })
    } catch {
      throw new AppError(
        503,
        'AI_SERVICE_UNAVAILABLE',
        'AI nutrition chatbot service is temporarily unavailable.',
      )
    }

    session.messages.push(
      { role: 'user', content: parsed.message, sources: [], createdAt: new Date() },
      {
        role: 'assistant',
        content: aiResult.answer,
        sources: aiResult.sources ?? [],
        createdAt: new Date(),
      },
    )
    await session.save()

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.id,
        reply: aiResult.answer,
        sources: aiResult.sources ?? [],
        disclaimer:
          aiResult.disclaimer ??
          'General nutrition information only — not medical diagnosis or treatment.',
      },
    })
  } catch (err) {
    next(err)
  }
}
