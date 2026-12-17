import { useRef, useState, type FormEvent } from 'react'
import { registeredEmailMessage, type AuthAction, type AuthResult, type Credentials } from '../../shared/auth'

export type SubmitCredentials = (action: AuthAction, credentials: Credentials) => Promise<AuthResult['state']>

type Props = {
  action: AuthAction
  onSubmit: SubmitCredentials
  onBusy?: (busy: boolean) => void
  initialEmail?: string
  onGoToLogin?: (email: string) => void
}

export function CredentialsForm({ action, onSubmit, onBusy, initialEmail = '', onGoToLogin }: Props) {
  const register = action === 'signup'
  const [error, setError] = useState('')
  const [signupFeedback, setSignupFeedback] = useState<{ email: string; repeated: boolean } | null>(null)
  const emailInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    setSignupFeedback(null)
    if (register && password !== data.get('confirm')) {
      setError('The passwords must match.')
      return
    }
    setError('')
    setBusy(true)
    onBusy?.(true)
    try {
      if (await onSubmit(action, { email, password }) === 'confirm-email') {
        // This records a request made in this tab, not the existence of an account.
        const key = 'expense-tracker.last-signup.' + (import.meta.env.VITE_SUPABASE_URL || 'local')
        let repeated = false
        try {
          repeated = sessionStorage.getItem(key) === email.toLowerCase()
          sessionStorage.setItem(key, email.toLowerCase())
        } catch {
          // The login and confirmation paths also work with browser storage disabled.
        }
        form.reset()
        setSignupFeedback({ email, repeated })
      }
    } catch (error) {
      setError(error instanceof Error && !(error instanceof TypeError) ? error.message : 'Unable to access your account. Try again.')
    } finally {
      setBusy(false)
      onBusy?.(false)
    }
  }

  if (signupFeedback) {
    const { email, repeated } = signupFeedback
    return <div className="signup-result">
      <div role="status" className="auth-feedback auth-guidance">
        <strong>{repeated ? 'Signup already requested' : 'Account already registered'}</strong>
        <p>To finish creating your account, open the confirmation link if it arrives at <b>{email}</b>.</p>
        <p>If you already have verified your account, you can log in.</p>
      </div>
      <button type="button" className="add" onClick={() => onGoToLogin?.(email)}>Log in</button>
      <button type="button" className="create-link" onClick={() => setSignupFeedback(null)}>Use another email</button>
    </div>
  }
  return <form className="credentials" onSubmit={submit} onChange={() => setError('')}>
    <label>Email address<input ref={emailInput} defaultValue={initialEmail} name="email" type="email" autoComplete="username" disabled={busy} required placeholder="you@example.com" /></label>
    <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} autoFocus={!register && !!initialEmail} disabled={busy} required minLength={register ? 8 : undefined} placeholder={register ? 'At least 8 characters' : 'Enter your password'} /></label>
    {register && <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" disabled={busy} required placeholder="Re-enter your password" /></label>}
    {error && <div role="alert" className="auth-feedback auth-error">
      <strong>{error === registeredEmailMessage ? 'Email already registered' : register ? 'Couldn’t create account' : 'Couldn’t log in'}</strong>
      <p>{error === registeredEmailMessage ? 'Log in with your existing password.' : error}</p>
    </div>}
    <button className="add" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    {onGoToLogin && <p className="signup-login">Already registered? <button type="button" disabled={busy}
      onClick={() => onGoToLogin(emailInput.current?.value.trim() || '')}>Log in</button></p>}
  </form>
}
