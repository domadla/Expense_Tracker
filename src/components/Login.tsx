import { useRef, useState } from 'react'
import { CredentialsForm, type SubmitCredentials } from './CredentialsForm'
import './Login.css'

export function Login({ onSubmit }: { onSubmit: SubmitCredentials }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return <main className="login-page">
    <div className="login-column">
      <h1>Expense Tracker</h1>
      <section className="card auth-card" aria-labelledby="login-heading">
        <h2 id="login-heading">Log in</h2>
        <CredentialsForm action="login" onSubmit={onSubmit} />
        <button className="create-link" onClick={() => { setOpen(true); dialog.current?.showModal() }}>Create account</button>
      </section>
    </div>
    <dialog ref={dialog} className="card auth-card signup-dialog" aria-labelledby="signup-heading" onCancel={event => { if (busy) event.preventDefault() }} onClose={() => setOpen(false)}>
      <header>
        <h2 id="signup-heading">Create account</h2>
        <button type="button" className="dialog-close" aria-label="Close create account" disabled={busy} onClick={() => dialog.current?.close()}>×</button>
      </header>
      {open && <CredentialsForm action="signup" onSubmit={onSubmit} onBusy={setBusy} />}
    </dialog>
  </main>
}
