import { money, type Category, type Expense } from '../data/expenses'
import { categoryColor } from '../data/categoryColor'

const percentage = new Intl.NumberFormat('en-PH', { style: 'percent', maximumFractionDigits: 1 })

export function Spending({ rows, categories, onExport }: { rows: Expense[]; categories: Category[]; onExport: () => void }) {
  const totals = new Map<string, bigint>()
  let total = 0n
  for (const row of rows) {
    total += row.cents
    totals.set(row.categoryId, (totals.get(row.categoryId) ?? 0n) + row.cents)
  }
  const breakdown = categories.map((category, index) => ({
    category, amount: totals.get(category.id) ?? 0n, color: categoryColor(index),
  }))
  breakdown.sort((a, b) => Number(b.amount - a.amount))
  return <>
    <section className="summary"><header><strong>Total Expenses</strong><button aria-haspopup="dialog" onClick={onExport}>⤓ &nbsp;Generate file</button></header>
      <div className="total">{money(total)} <small>PHP</small></div></section>
    <section className="card breakdown"><h2>By category</h2>
      <div className="bar" aria-hidden="true">{breakdown.map(({ category, amount, color }) =>
        amount > 0n && <i key={category.id} style={{ flex: Number(amount), backgroundColor: color }} />
      )}</div>
      <ul>{breakdown.map(({ category, amount, color }) => {
        const share = total === 0n ? 0 : Number(amount) / Number(total)
        return <li key={category.id}>
          <i style={{ backgroundColor: color }} />{category.name}
          <span className="breakdown-amount"><b>{money(amount)}</b><small>{percentage.format(share)}</small></span>
        </li>
      })}</ul>
    </section>
  </>
}
