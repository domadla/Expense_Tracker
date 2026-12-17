import { type Expense, type TrackerData } from './expenses'
import { localCategories } from './categoryStore'
import { supabase } from './supabase'

type DeviceExpense = { id: string; date: string; description: string; category: string; categoryId?: string; cents: string | number }

function deviceKey(account: string) {
  return 'expense-tracker.expenses.' + (supabase ? 'supabase.' : '') + account
}

function deviceExpenses(account: string): DeviceExpense[] {
  return JSON.parse(localStorage.getItem(deviceKey(account)) || '[]')
}

// Read by stable ID so a project-specific PostgREST row limit cannot truncate totals.
async function readPages<T extends { id: string }>(page: (after: string) => Promise<T[]>): Promise<T[]> {
  const rows: T[] = []
  let after = ''
  for (;;) {
    const batch = await page(after)
    if (!batch.length) return rows
    rows.push(...batch)
    after = batch[batch.length - 1].id
  }
}

async function loadRemote(account: string): Promise<TrackerData> {
  const client = supabase
  if (!client) return { categories: localCategories(account), expenses: [] }
  const [categories, expenses] = await Promise.all([
    readPages(async after => {
      const query = client.from('expense_categories').select('id,name,display_order,is_archived')
        .eq('user_id', account).order('id').limit(500)
      const { data, error } = await (after ? query.gt('id', after) : query)
      if (error) throw new Error(error.message)
      return data
    }),
    readPages(async after => {
      const query = client.from('expenses').select('id,date:expense_date,description,categoryId:category_id,cents:amount_cents::text')
        .eq('user_id', account).order('id').limit(500)
      const { data, error } = await (after ? query.gt('id', after) : query)
      if (error) throw new Error(error.message)
      return data
    }),
  ])
  categories.sort((a, b) => (a.display_order ?? Infinity) - (b.display_order ?? Infinity) || a.name.localeCompare(b.name))
  return {
    categories: categories.map(c => ({ id: c.id, name: c.name, archived: c.is_archived })),
    expenses: expenses.map(e => ({ ...e, cents: BigInt(e.cents) })),
  }
}

export async function loadTracker(account: string): Promise<TrackerData> {
  const data = await loadRemote(account)
  // Preserve entries saved by earlier versions on this device, including renamed categories.
  const byName = new Map(data.categories.map(c => [c.name, c]))
  const byId = new Map(data.categories.map(c => [c.id, c]))
  const deviceRows = deviceExpenses(account)
  let linked = false
  for (const row of deviceRows) {
    let category = row.categoryId ? byId.get(row.categoryId) : byName.get(row.category)
    if (!category) {
      category = { id: 'device:' + row.category, name: row.category, archived: true }
      byName.set(row.category, category)
      byId.set(category.id, category)
      data.categories.push(category)
    }
    if (!row.categoryId && !category.id.startsWith('device:')) {
      row.categoryId = category.id
      linked = true
    }
    data.expenses.push({ id: 'device:' + row.id, date: row.date, description: row.description,
      categoryId: category.id, cents: BigInt(row.cents), deviceOnly: !!supabase })
  }
  if (linked) localStorage.setItem(deviceKey(account), JSON.stringify(deviceRows))
  return data
}

export async function addExpense(account: string, expense: Expense): Promise<Expense> {
  if (!supabase) {
    const entries = deviceExpenses(account)
    if (!entries.some(e => e.id === expense.id)) {
      const category = localCategories(account).find(c => c.id === expense.categoryId && !c.archived)
      if (!category) throw new Error('Choose an active category for this expense.')
      entries.push({ id: expense.id, date: expense.date, description: expense.description, category: category.name, categoryId: category.id, cents: expense.cents.toString() })
      localStorage.setItem(deviceKey(account), JSON.stringify(entries))
    }
    return { ...expense, id: 'device:' + expense.id }
  }
  const { error } = await supabase.from('expenses').upsert({
    id: expense.id, user_id: account, expense_date: expense.date, description: expense.description,
    category_id: expense.categoryId, amount_cents: expense.cents.toString(),
  }, { onConflict: 'id', ignoreDuplicates: true })
  if (error) throw new Error(error.message)
  return expense
}

export async function deleteExpense(account: string, id: string) {
  if (id.startsWith('device:')) {
    localStorage.setItem(deviceKey(account), JSON.stringify(deviceExpenses(account).filter(e => e.id !== id.slice(7))))
    return
  }
  if (!supabase) throw new Error('The account service is unavailable.')
  const { error } = await supabase.from('expenses').delete().eq('user_id', account).eq('id', id)
  if (error) throw new Error(error.message)
}
