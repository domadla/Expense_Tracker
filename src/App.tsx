import { useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { Transactions } from './components/Transactions'
import { Spending } from './components/Spending'
import { sampleExpenses } from './data/expenses'
import './App.css'
import './components/Dropdown.css'

export default function App() {
  const [expenses, setExpenses] = useState(sampleExpenses)
  const [month, setMonth] = useState('2026-12')
  const [category, setCategory] = useState('')
  const months = [...new Set([month, ...expenses.map(e => e.date.slice(0, 7))])].sort().reverse()
  const rows = expenses.filter(e => e.date.startsWith(month) && (!category || category === e.category)).sort((a, b) => b.date.localeCompare(a.date))
  return <main><h1>Expense tracker</h1><div className="dashboard">
    <ExpenseForm onAdd={e => { setExpenses(list => [e, ...list]); setMonth(e.date.slice(0, 7)); setCategory('') }} />
    <Transactions rows={rows} months={months} month={month} category={category} onMonth={setMonth} onCategory={setCategory} onDelete={id => setExpenses(list => list.filter(e => e.id !== id))} />
    <Spending rows={rows} />
  </div></main>
}
