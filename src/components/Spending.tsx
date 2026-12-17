import { decimalAmount, money, type Category, type Expense } from '../data/expenses'

function exportCsv(rows: Expense[], categories: Category[]) {
  const names = new Map(categories.map(c => [c.id, c.name]))
  const lines = [['Date','Description','Category','Amount'], ...rows.map(e => [e.date,e.description,names.get(e.categoryId) ?? '',decimalAmount(e.cents)])]
  const csv = lines.map(row => row.map(v => '"' + (/^[=+@\-\t\r]/.test(v) ? "'" : '') + v.replaceAll('"','""') + '"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'expenses.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function Spending({ rows, categories }: { rows: Expense[]; categories: Category[] }) {
  const totals = new Map<string, bigint>()
  let total = 0n
  for (const row of rows) {
    total += row.cents
    totals.set(row.categoryId, (totals.get(row.categoryId) ?? 0n) + row.cents)
  }
  return <>
    <section className="summary"><header><strong>Spending summary</strong><button onClick={() => exportCsv(rows, categories)}>⤓ &nbsp;Generate file</button></header>
      <div className="total">{money(total)} <small>PHP</small></div></section>
    <section className="card breakdown"><h2>By category</h2><div className="bar" aria-hidden="true">{categories.map((c,i) => totals.has(c.id) && <i key={c.id} className={'color-' + i % 4} style={{ flex: Number(totals.get(c.id)) }} />)}</div>
      <ul>{categories.map((c,i) => <li key={c.id}><i className={'color-' + i % 4}/>{c.name}<b>{money(totals.get(c.id) ?? 0n)}</b></li>)}</ul>
    </section>
  </>
}
