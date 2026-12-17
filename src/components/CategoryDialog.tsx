import { useEffect, useRef, useState } from 'react'
import type { CategoryChange } from '../data/categoryStore'
import type { Category } from '../data/expenses'
import { Icon } from './Icon'
import './CategoryDialog.css'

type Props = { categories: Category[]; onChange: (change: CategoryChange) => Promise<Category>; onClose: () => void }

const confirmations = { add: 'Added', rename: 'Renamed', archive: 'Removed', restore: 'Restored' }

export function CategoryDialog({ categories, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const renameInput = useRef<HTMLInputElement>(null)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState('')
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<{ message: string; removed: boolean } | null>(null)
  const active = categories.filter(c => !c.archived)
  const removed = categories.filter(c => c.archived)

  useEffect(() => { dialog.current?.showModal() }, [])
  useEffect(() => { if (editingId) renameInput.current?.select() }, [editingId])

  async function save(change: CategoryChange) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice(null)
    try {
      const saved = await onChange(change)
      setNotice({ message: saved.name + ' ' + confirmations[change.action], removed: change.action === 'archive' })
      if (change.action === 'add') setNewName('')
      setEditingId('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this change. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={dialog} className="category-dialog" aria-labelledby="category-heading" onClose={onClose}
    onCancel={event => { if (busy) event.preventDefault() }}>
    <header>
      <h2 id="category-heading">Edit categories</h2>
      <button type="button" className="category-close" aria-label="Close category editor" disabled={busy} onClick={() => dialog.current?.close()}>×</button>
    </header>
    <div className="category-body">
      <form onSubmit={e => { e.preventDefault(); void save({ action: 'add', name: newName }) }}>
        <label htmlFor="new-category">New category</label>
        <input id="new-category" value={newName} placeholder="Category name" disabled={busy} onChange={e => setNewName(e.target.value)} required />
        <button className="category-primary" disabled={busy || !newName.trim()}>Add</button>
      </form>
      <ul aria-label="Active categories">{active.map(c => <li key={c.id}>
        {editingId === c.id ? <form onSubmit={e => { e.preventDefault(); void save({ action: 'rename', id: c.id, name: draft }) }}>
          <input ref={renameInput} aria-label={'New name for ' + c.name} value={draft} onChange={e => setDraft(e.target.value)} disabled={busy} required />
          <button className="category-primary" disabled={busy || !draft.trim()}>Save</button>
          <button type="button" disabled={busy} onClick={() => { setEditingId(''); setError('') }}>Cancel</button>
        </form> : <>
          <span>{c.name}</span>
          <button type="button" className="category-icon" aria-label={'Rename ' + c.name} title={'Rename ' + c.name} disabled={busy}
            onClick={() => { setDraft(c.name); setEditingId(c.id); setError(''); setNotice(null) }}><Icon name="pencil" /></button>
          <button type="button" className="category-icon category-remove" aria-label={'Remove ' + c.name} title={'Remove ' + c.name} disabled={busy}
            onClick={() => save({ action: 'archive', id: c.id })}><Icon name="trash" /></button>
        </>}
      </li>)}</ul>
      {!active.length && <p>No active categories. Add one to record an expense.</p>}
      {removed.length > 0 && <details>
        <summary>Removed categories ({removed.length})</summary>
        <p>Past expenses keep their category. Restore it to use it again.</p>
        <ul>{removed.map(c => <li key={c.id}><span>{c.name}</span>
          <button type="button" aria-label={'Restore ' + c.name} disabled={busy} onClick={() => save({ action: 'restore', id: c.id })}>Restore</button>
        </li>)}</ul>
      </details>}
    </div>
    <div role="status" aria-atomic="true" className="category-feedback" data-removal={notice?.removed}>{notice && <><Icon name="check" /><span>{notice.message}</span></>}</div>
    {error && <div role="alert" className="category-feedback category-error">{error}</div>}
  </dialog>
}
