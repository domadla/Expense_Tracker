import express, { type ErrorRequestHandler, type RequestHandler } from 'express'
import type { AuthAction } from '../../shared/auth.ts'
import { authenticate, AuthRequestError, parseCredentials, type AuthConfig } from './service.ts'

export function createAuthRouter(config: AuthConfig) {
  const router = express.Router()
  router.use((_request, response, next) => {
    response.set('Cache-Control', 'no-store')
    next()
  })
  router.use(express.json({ limit: '16kb' }))

  function handle(action: AuthAction): RequestHandler {
    return async (request, response) => {
      if (!request.is('application/json')) throw new AuthRequestError(415, 'Send credentials as JSON.')
      const credentials = parseCredentials(request.body, action)
      if (!config.url || !config.publishableKey) throw new AuthRequestError(503, 'Supabase is not configured.')
      const result = await authenticate(config, action, credentials)
      response.json(result)
    }
  }
  router.post('/signup', handle('signup'))
  router.post('/login', handle('login'))
  const handleError: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof AuthRequestError) {
      response.status(error.status).json({ error: error.message })
    } else if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
      response.status(error.status).json({ error: 'Invalid request body.' })
    } else {
      response.status(502).json({ error: 'The account service is unavailable. Try again shortly.' })
    }
  }
  router.use(handleError)
  return router
}

export function createAuthApi(env: Record<string, string | undefined>) {
  const api = express()
  api.disable('x-powered-by')
  api.use('/api/auth', createAuthRouter({
    url: env.VITE_SUPABASE_URL?.trim() ?? '',
    publishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '',
  }))
  return api
}
