import { createApp } from './app.js'
import { connectDatabase } from './config/database.js'
import { assertValidProductionEnv, env } from './config/env.js'
import { warmUpOllamaModel } from './services/voiceAgentService.js'

async function startServer() {
  assertValidProductionEnv()

  try {
    await connectDatabase()
  } catch (err) {
    if (env.nodeEnv === 'production') {
      throw err
    }
    console.warn(
      'MongoDB not reachable in development; continuing with Express API (voice-agent & health routes active):',
      err instanceof Error ? err.message : err,
    )
  }

  const app = createApp()
  const server = app.listen(env.port, () => {
    console.log(`NutriLens API listening on http://127.0.0.1:${env.port}`)
    warmUpOllamaModel()
  })

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.port} is already in use. Stop the existing process on port ${env.port} or set PORT in server/.env.`,
      )
      process.exit(1)
    }
    console.error('NutriLens server error:', err)
    process.exit(1)
  })
}

startServer().catch((err) => {
  console.error('Failed to start NutriLens server:', err)
  process.exit(1)
})
