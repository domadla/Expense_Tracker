import { useRef, useState, type FormEvent } from 'react'
import { authenticate } from '../data/accounts'
import { supabase } from '../data/supabase'
import './Login.css'

function Credentials({ register = false, onLogin, onBusy }: {
  register?: boolean
  onLogin: (email: string) => void
  onBusy?: (busy: boolean) => void
}) {
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim().toLowerCase()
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
      if (supabase) {
        const credentials = { email, password }
        const { data, error } = register
          ? await supabase.auth.signUp(credentials)
          : await supabase.auth.signInWithPassword(credentials)
        if (error) setError(error.message)
        else if (register && !data.session) setNotice('Check your email to confirm your account, then log in.')
        return
      }
      const message = await authenticate(email, password, register)
      if (message) setError(message)
      else onLogin(email)
    } catch {
      setError(supabase ? 'Unable to reach Supabase. Check your connection and try again.' : 'Unable to access your local account. Enable browser storage and use HTTPS or localhost.')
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

export function Login({ onLogin }: { onLogin: (email: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return <main className="login-page">
    <div className="login-column">
      <h1>Expense Tracker</h1>
      <section className="card auth-card" aria-labelledby="login-heading">
        <h2 id="login-heading">Log in</h2>
        <Credentials onLogin={onLogin} />
        <button className="create-link" onClick={() => { setOpen(true); dialog.current?.showModal() }}>Create account</button>
      </section>
    </div>
    <dialog ref={dialog} className="card auth-card signup-dialog" aria-labelledby="signup-heading" onCancel={event => { if (busy) event.preventDefault() }} onClose={() => setOpen(false)}>
      <header>
        <h2 id="signup-heading">Create account</h2>
        <button type="button" className="dialog-close" aria-label="Close create account" disabled={busy} onClick={() => dialog.current?.close()}>×</button>
      </header>
      {open && <Credentials register onLogin={onLogin} onBusy={setBusy} />}
    </dialog>
  </main>
}
