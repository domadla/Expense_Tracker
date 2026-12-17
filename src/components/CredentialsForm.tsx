import { useState, type FormEvent } from 'react'
import type { AuthAction, AuthResult, Credentials } from '../../shared/auth'

export type SubmitCredentials = (action: AuthAction, credentials: Credentials) => Promise<AuthResult['state']>

type Props = {
  action: AuthAction
  onSubmit: SubmitCredentials
  onBusy?: (busy: boolean) => void
}

export function CredentialsForm({ action, onSubmit, onBusy }: Props) {
  const register = action === 'signup'
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email'))
    const password = String(data.get('password'))
    setNotice('')
    if (register && password !== data.get('confirm')) {
      setError('The passwords must match.')
      return
    }
    setError('')
    setBusy(true)
    onBusy?.(true)
    try {
      if (await onSubmit(action, { email, password }) === 'confirm-email') {
        form.reset()
        setNotice('Check your email to confirm your account, then log in.')
      }
    } catch (error) {
      setError(error instanceof Error && !(error instanceof TypeError) ? error.message : 'Unable to access your account. Try again.')
    } finally {
      setBusy(false)
      onBusy?.(false)
    }
  }

  return <form className="credentials" onSubmit={submit}>
    <label>Email address<input name="email" type="email" autoComplete="username" required placeholder="you@example.com" /></label>
    <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : undefined} placeholder={register ? 'At least 8 characters' : 'Enter your password'} /></label>
    {register && <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required placeholder="Re-enter your password" /></label>}
    {error && <p role="alert" className="auth-error">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    <button className="add" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
  </form>
}
