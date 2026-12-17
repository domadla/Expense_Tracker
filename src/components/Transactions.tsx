import { useState, type CSSProperties } from 'react'
import { categoryColor } from '../data/categoryColor'
import { DeleteExpenseDialog } from './DeleteExpenseDialog'
import { formatDate, money, months, type Expense, type Category, type ExpenseFilters } from '../data/expenses'

type Props = {
  rows: Expense[]
  categories: Category[]
  years: string[]
  filters: ExpenseFilters
  onFilter: (filters: ExpenseFilters) => void
  onDelete: (expense: Expense) => Promise<void>
}

export function Transactions({ rows, categories, years, filters, onFilter, onDelete }: Props) {
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null)
  const badges = new Map(categories.map((c, index) => [c.id, { name: c.name, color: categoryColor(index) }]))
  return <section className="card transactions">
    <header><h2>Transactions</h2><div className="filters">
      <select aria-label="Month" value={filters.month} onChange={e => onFilter({ ...filters, month: e.target.value })}>
        <option value="">All months</option>{months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
      </select>
      <select aria-label="Year" value={filters.year} onChange={e => onFilter({ ...filters, year: e.target.value })}>
        <option value="">All years</option>{years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>
      <select aria-label="Filter category" value={filters.categoryId} onChange={e => onFilter({ ...filters, categoryId: e.target.value })}><option value="">All categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
    </div></header>
    <div className="scroll"><table><thead><tr>{['Date','Description','Category','Amount','Delete'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(e => {
        const badge = badges.get(e.categoryId)
        return <tr key={e.id}><td>{formatDate(e.date, { month: 'short', day: '2-digit', year: filters.year ? undefined : 'numeric' })}</td><td>{e.description}{e.deviceOnly && <small className="device-note">On this device</small>}</td><td><span className="badge" style={{ '--category-color': badge?.color } as CSSProperties}>{badge?.name}</span></td><td>{money(e.cents)}</td><td>
        <button aria-label={'Delete ' + e.description} onClick={() => setPendingDelete(e)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h16M9 6V3h6v3M7 6l1 15h8l1-15M10 10v7m4-7v7"/></svg></button>
      </td></tr>
      })}</tbody></table></div>
    <footer>Showing {rows.length} {rows.length === 1 ? 'expense' : 'expenses'}</footer>
    {pendingDelete && <DeleteExpenseDialog expense={pendingDelete} onDelete={onDelete} onClose={() => setPendingDelete(null)} />}
  </section>
}
