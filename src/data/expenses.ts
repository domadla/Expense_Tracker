export type Category = { id: string; name: string; archived: boolean }
export type Expense = { id: string; date: string; description: string; categoryId: string; cents: bigint; deviceOnly?: boolean }
export type TrackerData = { categories: Category[]; expenses: Expense[] }

export const defaultCategories: Category[] = ['Home & living', 'Food & drink', 'Transport', 'Entertainment']
  .map(name => ({ id: name, name, archived: false }))

export function parseAmount(input: string): bigint {
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(input)) {
    throw new Error('Enter a positive amount with up to two decimal places.')
  }
  const [pesos, centavos = ''] = input.split('.')
  const cents = BigInt(pesos || '0') * 100n + BigInt(centavos.padEnd(2, '0'))
  if (cents <= 0n || cents > 9223372036854775807n) throw new Error('Enter an amount within the supported range, starting at ₱0.01.')
  return cents
}

export function decimalAmount(cents: bigint) {
  return (cents / 100n).toString() + '.' + (cents % 100n).toString().padStart(2, '0')
}

export function money(cents: bigint) {
  return '₱' + (cents / 100n).toLocaleString('en-PH') + '.' + (cents % 100n).toString().padStart(2, '0')
}

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', options)

export type ExpenseFilters = { year: string; month: string; categoryId: string }

export const months = Array.from({ length: 12 }, (_, index) => {
  const value = String(index + 1).padStart(2, '0')
  return { value, label: formatDate('2000-' + value + '-01', { month: 'long' }) }
})

export function filterExpenses(expenses: Expense[], { year, month, categoryId }: ExpenseFilters) {
  return expenses.filter(e => {
    const [expenseYear, expenseMonth] = e.date.split('-')
    return (!year || expenseYear === year) && (!month || expenseMonth === month) && (!categoryId || e.categoryId === categoryId)
  })
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
}
