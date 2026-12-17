import { useEffect, useState } from 'react'
import type { AuthAction, Credentials } from '../../shared/auth'
import { authenticate as authenticateLocally, currentAccount, sessionKey } from '../data/accounts'
import { configurationError, supabase } from '../data/supabase'
import { submitCredentials } from './authApi'

export function useAuthSession() {
  const [account, setAccount] = useState<string | null | undefined>(() =>
    supabase || configurationError ? undefined : currentAccount())
  const [logoutError, setLogoutError] = useState('')

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccount(session ? 'supabase.' + session.user.id : null)
      setLogoutError('')
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function submit(action: AuthAction, credentials: Credentials) {
    if (supabase) return submitCredentials(supabase, action, credentials)
    const email = credentials.email.trim().toLowerCase()
    const message = await authenticateLocally(email, credentials.password, action === 'signup')
    if (message) throw new Error(message)
    setAccount(email)
    return 'signed-in' as const
  }

  async function logout() {
    setLogoutError('')
    try {
      if (supabase) {
        const { error } = await supabase.auth.signOut({ scope: 'local' })
        if (error) setLogoutError(error.message)
      } else {
        sessionStorage.removeItem(sessionKey)
        setAccount(null)
      }
    } catch {
      setLogoutError('Unable to log out. Try again.')
    }
  }
  return { account, configurationError, submit, logout, logoutError }
}
