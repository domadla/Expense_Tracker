import { useEffect, useRef, useState } from 'react'
import { formatDate, money, type Expense } from '../data/expenses'
import './DeleteExpenseDialog.css'

type Props = {
  expense: Expense
  onDelete: (expense: Expense) => Promise<void>
  onClose: () => void
}

export function DeleteExpenseDialog({ expense, onDelete, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { dialog.current?.showModal() }, [])

  async function confirm() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onDelete(expense)
      dialog.current?.close()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to delete this expense. Try again.')
      setBusy(false)
    }
  }

  return <dialog ref={dialog} className="delete-expense-dialog" aria-labelledby="delete-expense-title"
    aria-describedby="delete-expense-message" onClose={onClose} onCancel={event => { if (busy) event.preventDefault() }}>
    <h2 id="delete-expense-title">Delete expense?</h2>
    <p id="delete-expense-message">Are you sure you want to delete <strong>“{expense.description}”</strong> ({money(expense.cents)} on {formatDate(expense.date, { month: 'short', day: 'numeric', year: 'numeric' })})?</p>
    {error && <p role="alert">{error}</p>}
    <div className="delete-expense-actions">
      <button type="button" autoFocus disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
      <button type="button" disabled={busy} onClick={confirm}>{busy ? 'Deleting…' : 'Delete expense'}</button>
    </div>
  </dialog>
}
