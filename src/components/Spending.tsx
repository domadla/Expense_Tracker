import { categories, money, type Expense } from '../data/expenses'

function exportCsv(rows: Expense[]) {
  const lines = [['Date','Description','Category','Amount'], ...rows.map(e => [e.date,e.description,e.category,(e.cents / 100).toFixed(2)])]
  const csv = lines.map(row => row.map(v => '"' + (/^[=+@\-\t\r]/.test(v) ? "'" : '') + v.replaceAll('"','""') + '"').join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'expenses.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function Spending({ rows }: { rows: Expense[] }) {
  const totals = categories.map(category => rows.reduce((sum,e) => sum + (e.category === category ? e.cents : 0), 0))
  const total = totals.reduce((sum,n) => sum + n, 0)
  return <>
    <section className="summary"><header><strong>Spending summary</strong><button onClick={() => exportCsv(rows)}>⤓ &nbsp;Generate file</button></header>
      <div className="total">{money(total)} <small>PHP</small></div></section>
    <section className="card breakdown"><h2>By category</h2><div className="bar" aria-hidden="true">{totals.map((n,i) => n > 0 && <i key={i} className={'color-' + i} style={{ flex: n }} />)}</div>
      <ul>{categories.map((c,i) => <li key={c}><i className={'color-' + i}/>{c}<b>{money(totals[i])}</b></li>)}</ul>
    </section>
  </>
}