export const expenseKey = (account: string) => 'expense-tracker.expenses.' + account

export const categories = ['Home & living', 'Food & drink', 'Transport', 'Entertainment'] as const
export type Category = typeof categories[number]
export type Expense = { id: string; date: string; description: string; category: Category; cents: number }

export const sampleExpenses: Expense[] = [
  { id: '1', date: '2026-12-16', description: 'Weekly groceries', category: 'Food & drink', cents: 8640 },
  { id: '2', date: '2026-12-14', description: 'Transit pass', category: 'Transport', cents: 4200 },
  { id: '3', date: '2026-12-12', description: 'Desk lamp', category: 'Home & living', cents: 6499 },
  { id: '4', date: '2026-12-10', description: 'Lunch with Maya', category: 'Food & drink', cents: 2680 },
  { id: '5', date: '2026-12-08', description: 'Cinema tickets', category: 'Entertainment', cents: 1800 },
  { id: '6', date: '2026-12-05', description: 'Utilities', category: 'Home & living', cents: 24000 },
]

export const money = (cents: number) => '₱' + (cents / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', options)
