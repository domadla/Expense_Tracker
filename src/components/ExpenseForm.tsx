import { useRef, useState, type FormEvent } from 'react'
import { parseAmount, type Category, type Expense } from '../data/expenses'

export function ExpenseForm({ categories, onAdd }: { categories: Category[]; onAdd: (expense: Expense) => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [today] = useState(() => new Date().toLocaleDateString('sv-SE'))
  const draftId = useRef('')
  const active = categories.filter(c => !c.archived)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const values = new FormData(form)
    setBusy(true)
    setError('')
    try {
      draftId.current ||= crypto.randomUUID()
      await onAdd({ id: draftId.current, date: String(values.get('date')), description: String(values.get('description')).trim(),
        categoryId: String(values.get('category')), cents: parseAmount(String(values.get('amount')).trim()) })
      form.reset()
      draftId.current = ''
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this expense.')
    } finally {
      setBusy(false)
    }
  }
  return <section className="card entry">
    <h2>Add expense</h2>
    <form onSubmit={submit} onChange={() => { draftId.current = ''; setError('') }}>
      <label>Date<input name="date" type="date" disabled={busy} defaultValue={today} required /></label>
      <label>Description<input name="description" disabled={busy} placeholder="e.g. Grocery run" pattern=".*\S.*" required /></label>
      <label>Category<select name="category" aria-label="Category" disabled={busy} defaultValue="" required><option value="" disabled>Select category</option>{active.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Amount<input name="amount" inputMode="decimal" disabled={busy} placeholder="₱0.00" required /></label>
      <button className="add" disabled={busy || !active.length}>{busy ? 'Saving…' : '＋ Add expense'}</button>
    </form>
    {!active.length && <p role="status">You have no active expense categories.</p>}
    {error && <p role="alert">{error}</p>}
  </section>
}
