import { categories, type Category, type Expense } from '../data/expenses'

export function ExpenseForm({ onAdd }: { onAdd: (expense: Expense) => void }) {
  return <section className="card entry">
    <h2>Add expense</h2>
    <form onSubmit={event => {
      event.preventDefault()
      const form = event.currentTarget
      const values = new FormData(form)
      onAdd({ id: crypto.randomUUID(), date: String(values.get('date')), description: String(values.get('description')).trim(),
        category: values.get('category') as Category, cents: Math.round(Number(values.get('amount')) * 100) })
      form.reset()
    }}>
      <label>Date<input name="date" type="date" defaultValue="2026-12-17" required /></label>
      <label>Description<input name="description" placeholder="e.g. Grocery run" pattern=".*\S.*" required /></label>
      <label>Category<select name="category" defaultValue="" required><option value="" disabled>Select category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Amount<input name="amount" type="number" min=".01" step=".01" placeholder="₱0.00" required /></label>
      <button className="add">＋ &nbsp;Add expense</button>
    </form>
  </section>
}