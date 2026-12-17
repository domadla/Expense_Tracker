import { useEffect, useState } from 'react'
import { addExpense, deleteExpense, loadTracker } from '../data/expenseStore'
import type { Expense, TrackerData } from '../data/expenses'
import { ExpenseForm } from './ExpenseForm'
import { Spending } from './Spending'
import { Transactions } from './Transactions'

export function Tracker({ account, onLogout }: { account: string; onLogout: () => void }) {
  const [data, setData] = useState<TrackerData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [month, setMonth] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    let current = true
    loadTracker(account).then(result => {
      if (!current) return
      setData(result)
      const latest = result.expenses.reduce((date, e) => e.date > date ? e.date : date, '')
      setMonth((latest || new Date().toLocaleDateString('sv-SE')).slice(0, 7))
    }).catch(cause => {
      if (current) setError(cause instanceof Error ? cause.message : 'Unable to load expenses.')
    })
    return () => { current = false }
  }, [account, attempt])

  async function add(expense: Expense) {
    const saved = await addExpense(account, expense)
    setData(previous => previous && { ...previous, expenses: [saved, ...previous.expenses.filter(e => e.id !== saved.id)] })
    setMonth(saved.date.slice(0, 7))
    setCategory('')
  }

  async function remove(id: string) {
    await deleteExpense(account, id)
    setData(previous => previous && { ...previous, expenses: previous.expenses.filter(e => e.id !== id) })
  }

  const expenses = data?.expenses ?? []
  const months = [...new Set([month, ...expenses.map(e => e.date.slice(0, 7))])].sort().reverse()
  const rows = expenses.filter(e => e.date.startsWith(month) && (!category || category === e.categoryId))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
  return <main>
    <header className="tracker-header"><h1>Expense tracker</h1><button onClick={onLogout}>Log out</button></header>
    {error && <p role="alert">{error} <button onClick={() => { setError(''); setAttempt(n => n + 1) }}>Retry</button></p>}
    {!data && !error && <p role="status">Loading expenses…</p>}
    {data && <div className="dashboard">
      <ExpenseForm categories={data.categories} onAdd={add} />
      <Transactions categories={data.categories} rows={rows} months={months} month={month} category={category} onMonth={setMonth} onCategory={setCategory} onDelete={remove} />
      <Spending rows={rows} categories={data.categories} />
    </div>}
  </main>
}
