import { AuthClient } from '@supabase/supabase-js'
import { registeredEmailMessage, type AuthAction, type AuthResult, type Credentials } from '../../shared/auth.ts'

export type AuthConfig = { url: string; publishableKey: string }

export function parseCredentials(input: unknown, action: AuthAction): Credentials {
  if (!input || typeof input !== 'object' || !('email' in input) || !('password' in input)) {
    throw new AuthRequestError(400, 'Enter your email address and password.')
  }
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthRequestError(400, 'Enter a valid email address.')
  }
  const password = input.password
  if (typeof password !== 'string' || !password) {
    throw new AuthRequestError(400, 'Enter your password.')
  }
  if (action === 'signup' && password.length < 8) {
    throw new AuthRequestError(400, 'Use at least 8 characters for your password.')
  }
  return { email, password }
}

export class AuthRequestError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function authenticate(config: AuthConfig, action: AuthAction, credentials: Credentials): Promise<AuthResult> {
  // A request owns its auth client so concurrent logins cannot share session state.
  const auth = new AuthClient({
    url: new URL('/auth/v1', config.url).href,
    headers: { apikey: config.publishableKey },
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
    skipAutoInitialize: true,
  })
  try {
    const { data, error } = action === 'signup'
      ? await auth.signUp(credentials)
      : await auth.signInWithPassword(credentials)
    if (error) {
      if (action === 'signup' && (error.code === 'user_already_exists' || error.code === 'email_exists')) {
        throw new AuthRequestError(409, registeredEmailMessage)
      }
      if (error.status === 429) throw new AuthRequestError(429, 'Too many attempts. Wait a moment and try again.')
      if (error.code === 'invalid_credentials') throw new AuthRequestError(401, 'Email or password is incorrect.')
      if (error.status && error.status >= 400 && error.status < 500) {
        throw new AuthRequestError(error.status, error.message)
      }
      throw new AuthRequestError(502, 'The account service is unavailable. Try again shortly.')
    }
    if (data.session) {
      const { access_token, refresh_token } = data.session
      return { state: 'signed-in', session: { access_token, refresh_token } }
    }
    if (action === 'signup' && data.user) return { state: 'confirm-email' }
    throw new AuthRequestError(502, 'The account service returned an incomplete response.')
  } finally {
    await auth.dispose()
  }
}
