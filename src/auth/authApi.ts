import type { SupabaseClient } from '@supabase/supabase-js'
import type { AuthAction, AuthResult, Credentials } from '../../shared/auth'

export async function submitCredentials(client: SupabaseClient, action: AuthAction, credentials: Credentials) {
  const response = await fetch('/api/auth/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The account service is unavailable. Try again shortly.')
  }
  const result: AuthResult | { error: string } = await response.json()
  if ('error' in result) throw new Error(result.error)
  if (!response.ok) throw new Error('The account request failed. Try again.')
  if (result.state === 'signed-in') {
    const { error } = await client.auth.setSession(result.session)
    if (error) throw new Error('Unable to open your session. Please log in again.')
  }
  return result.state
}
