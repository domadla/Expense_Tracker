import { useEffect, useState } from 'react'
import { addExpense, deleteExpense, loadTracker } from '../data/expenseStore'
import { filterExpenses, type Expense, type ExpenseFilters, type TrackerData } from '../data/expenses'
import { ExpenseForm } from './ExpenseForm'
import { Spending } from './Spending'
import { Transactions } from './Transactions'
import { ExportDialog } from './ExportDialog'
import { CategoryDialog } from './CategoryDialog'
import { Icon } from './Icon'
import { saveCategory, type CategoryChange } from '../data/categoryStore'

export function Tracker({ account, onLogout }: { account: string; onLogout: () => void }) {
  const [data, setData] = useState<TrackerData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [currentYear] = useState(() => String(new Date().getFullYear()))
  const [filters, setFilters] = useState<ExpenseFilters>({ year: '', month: '', categoryId: '' })
  const [exportOpen, setExportOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [notice, setNotice] = useState<{ message: string; removed?: boolean } | null>(null)

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    let current = true
    loadTracker(account).then(result => {
      if (!current) return
      setData(result)
      const latest = result.expenses.reduce((date, e) => e.date > date ? e.date : date, '')
      const [year, month] = (latest || new Date().toLocaleDateString('sv-SE')).split('-')
      setFilters({ year, month, categoryId: '' })
    }).catch(cause => {
      if (current) setError(cause instanceof Error ? cause.message : 'Unable to load expenses.')
    })
    return () => { current = false }
  }, [account, attempt])

  async function add(expense: Expense) {
    setNotice(null)
    const saved = await addExpense(account, expense)
    setData(previous => previous && { ...previous, expenses: [saved, ...previous.expenses.filter(e => e.id !== saved.id)] })
    const [year, month] = saved.date.split('-')
    setFilters(previous => ({ year: previous.year && year, month: previous.month && month, categoryId: '' }))
    setNotice({ message: `Added expense “${saved.description}”.` })
  }

  async function remove(expense: Expense) {
    setNotice(null)
    await deleteExpense(account, expense.id)
    setData(previous => previous && { ...previous, expenses: previous.expenses.filter(e => e.id !== expense.id) })
    setNotice({ message: `Deleted expense “${expense.description}”.`, removed: true })
  }

  async function changeCategory(change: CategoryChange) {
    const saved = await saveCategory(account, change)
    setData(previous => {
      if (!previous) return previous
      const categories = previous.categories.some(c => c.id === saved.id)
        ? previous.categories.map(c => c.id === saved.id ? saved : c)
        : [...previous.categories, saved]
      return { ...previous, categories }
    })
    return saved
  }

  const expenses = data?.expenses ?? []
  const years = [...new Set([currentYear, filters.year, ...expenses.map(e => e.date.split('-')[0])].filter(Boolean))].sort((a, b) => Number(b) - Number(a))
  const rows = filterExpenses(expenses, filters)
  return <main>
    <header className="tracker-header"><h1>Expense tracker</h1><button onClick={onLogout}>Log out</button></header>
    {error && <p role="alert">{error} <button onClick={() => { setError(''); setAttempt(n => n + 1) }}>Retry</button></p>}
    {!data && !error && <p role="status">Loading expenses…</p>}
    {data && <div className="dashboard">
      <ExpenseForm categories={data.categories} onAdd={add} onEditCategories={() => setCategoriesOpen(true)} />
      <Transactions categories={data.categories} rows={rows} years={years} filters={filters} onFilter={setFilters} onDelete={remove} />
      <Spending rows={rows} categories={data.categories} onExport={() => { setNotice(null); setExportOpen(true) }} />
    </div>}
    {data && exportOpen && <ExportDialog data={data} years={years} initialFilters={filters} onClose={() => setExportOpen(false)}
      onGenerated={filename => setNotice({ message: `Generated ${filename}` })} />}
    {data && categoriesOpen && <CategoryDialog categories={data.categories.filter(c => !c.id.startsWith('device:'))} onChange={changeCategory} onClose={() => setCategoriesOpen(false)} />}
    <div className="tracker-notice" role="status" aria-atomic="true" data-removal={notice?.removed}>
      {notice && <><Icon name="check" />
        <span>{notice.message}</span></>}
    </div>
  </main>
}
