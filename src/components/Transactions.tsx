import { categories, formatDate, money, type Expense } from '../data/expenses'

type Props = { rows: Expense[]; months: string[]; month: string; category: string; onMonth: (v: string) => void; onCategory: (v: string) => void; onDelete: (id: string) => void }

export function Transactions({ rows, months, month, category, onMonth, onCategory, onDelete }: Props) {
  return <section className="card transactions">
    <header><h2>Transactions</h2><div className="filters">
      <select aria-label="Month" value={month} onChange={e => onMonth(e.target.value)}>{months.map(m => <option value={m} key={m}>{formatDate(m + '-01', { month: 'short', year: 'numeric' })}</option>)}</select>
      <select aria-label="Filter category" value={category} onChange={e => onCategory(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
    </div></header>
    <div className="scroll"><table><thead><tr>{['Date','Description','Category','Amount','Delete'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(e => <tr key={e.id}><td>{formatDate(e.date, { month: 'short', day: '2-digit' })}</td><td>{e.description}</td><td><span className={'badge badge-' + categories.indexOf(e.category)}>{e.category}</span></td><td>{money(e.cents)}</td><td>
        <button aria-label={'Delete ' + e.description} onClick={() => onDelete(e.id)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h16M9 6V3h6v3M7 6l1 15h8l1-15M10 10v7m4-7v7"/></svg></button>
      </td></tr>)}</tbody></table></div>
    <footer>Showing {rows.length} {rows.length === 1 ? 'expense' : 'expenses'}</footer>
  </section>
}