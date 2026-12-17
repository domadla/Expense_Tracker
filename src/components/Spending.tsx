import { money, type Category, type Expense } from '../data/expenses'

export function Spending({ rows, categories, onExport }: { rows: Expense[]; categories: Category[]; onExport: () => void }) {
  const totals = new Map<string, bigint>()
  let total = 0n
  for (const row of rows) {
    total += row.cents
    totals.set(row.categoryId, (totals.get(row.categoryId) ?? 0n) + row.cents)
  }
  return <>
    <section className="summary"><header><strong>Spending summary</strong><button aria-haspopup="dialog" onClick={onExport}>⤓ &nbsp;Generate file</button></header>
      <div className="total">{money(total)} <small>PHP</small></div></section>
    <section className="card breakdown"><h2>By category</h2><div className="bar" aria-hidden="true">{categories.map((c,i) => totals.has(c.id) && <i key={c.id} className={'color-' + i % 4} style={{ flex: Number(totals.get(c.id)) }} />)}</div>
      <ul>{categories.map((c,i) => <li key={c.id}><i className={'color-' + i % 4}/>{c.name}<b>{money(totals.get(c.id) ?? 0n)}</b></li>)}</ul>
    </section>
  </>
}
