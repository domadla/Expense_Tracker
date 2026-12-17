import { defaultCategories, type Category } from './expenses'
import { supabase } from './supabase'

export type CategoryChange =
  | { action: 'add'; name: string }
  | { action: 'rename'; id: string; name: string }
  | { action: 'archive' | 'restore'; id: string }

const categoryKey = (account: string) => 'expense-tracker.categories.' + account

export function localCategories(account: string): Category[] {
  const stored = localStorage.getItem(categoryKey(account))
  return stored ? JSON.parse(stored) : [...defaultCategories]
}

export async function saveCategory(account: string, change: CategoryChange): Promise<Category> {
  const name = 'name' in change ? change.name.trim() : undefined
  if (name === '') throw new Error('Enter a category name.')
  const duplicate = 'That category name is already in use. Check removed categories too.'

  if (supabase) {
    const table = supabase.from('expense_categories')
    // The database assigns the owner and ID on insert.
    const query = change.action === 'add'
      ? table.insert({ name })
      : table.update(change.action === 'rename' ? { name } : { is_archived: change.action === 'archive' })
        .eq('user_id', account).eq('id', change.id)
    const { data, error } = await query.select('id,name,archived:is_archived').single()
    if (error) throw new Error(error.code === '23505' ? duplicate : error.message)
    return data
  }

  const categories = localCategories(account)
  const previous = 'id' in change ? categories.find(c => c.id === change.id) : undefined
  if ('id' in change && !previous) throw new Error('Category could not be found.')
  if (name && categories.some(c => c.id !== previous?.id && c.name.trim().toLowerCase() === name.toLowerCase())) {
    throw new Error(duplicate)
  }
  const saved: Category = {
    id: previous?.id ?? crypto.randomUUID(),
    name: name ?? previous!.name,
    archived: change.action === 'rename' ? previous!.archived : change.action === 'archive',
  }
  const updated = previous ? categories.map(c => c.id === saved.id ? saved : c) : [...categories, saved]
  localStorage.setItem(categoryKey(account), JSON.stringify(updated))
  return saved
}
