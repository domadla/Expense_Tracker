import { useEffect, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { Transactions } from './components/Transactions'
import { Spending } from './components/Spending'
import { Login } from './components/Login'
import { currentAccount, expenseKey, sessionKey } from './data/accounts'
import { configurationError, supabase } from './data/supabase'
import type { Expense } from './data/expenses'
import './App.css'
import './components/Dropdown.css'

export default function App() {
  const [account, setAccount] = useState<string | null | undefined>(() =>
    supabase || configurationError ? undefined : currentAccount())
  const [logoutError, setLogoutError] = useState('')
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccount(session ? 'supabase.' + session.user.id : null)
      setLogoutError('')
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (configurationError) return <main><p role="alert">{configurationError}</p></main>
  if (account === undefined) return <main><p role="status">Loading your session…</p></main>
  if (!account) return <Login onLogin={setAccount} />
  async function logout() {
    if (supabase) {
      try {
        const { error } = await supabase.auth.signOut({ scope: 'local' })
        if (error) setLogoutError(error.message)
      } catch {
        setLogoutError('Unable to log out. Check your connection and try again.')
      }
    } else {
      sessionStorage.removeItem(sessionKey)
      setAccount(null)
    }
  }
  return <>
    {logoutError && <p role="alert">{logoutError}</p>}
    <Tracker key={account} account={account} onLogout={logout} />
  </>
}

function Tracker({ account, onLogout }: { account: string; onLogout: () => void }) {
  const key = expenseKey(account)
  const [expenses, setExpenses] = useState<Expense[]>(() => JSON.parse(localStorage.getItem(key) || '[]'))
  const [month, setMonth] = useState(() => expenses[0]?.date.slice(0, 7) || new Date().toLocaleDateString('sv-SE').slice(0, 7))
  const [category, setCategory] = useState('')
  function updateExpenses(change: (list: Expense[]) => Expense[]) {
    const next = change(JSON.parse(localStorage.getItem(key) || '[]'))
    localStorage.setItem(key, JSON.stringify(next))
    setExpenses(next)
  }
  const months = [...new Set([month, ...expenses.map(e => e.date.slice(0, 7))])].sort().reverse()
  const rows = expenses.filter(e => e.date.startsWith(month) && (!category || category === e.category)).sort((a, b) => b.date.localeCompare(a.date))
  return <main><header className="tracker-header"><h1>Expense tracker</h1><button onClick={onLogout}>Log out</button></header><div className="dashboard">
    <ExpenseForm onAdd={e => { updateExpenses(list => [e, ...list]); setMonth(e.date.slice(0, 7)); setCategory('') }} />
    <Transactions rows={rows} months={months} month={month} category={category} onMonth={setMonth} onCategory={setCategory} onDelete={id => updateExpenses(list => list.filter(e => e.id !== id))} />
    <Spending rows={rows} />
  </div></main>
}
