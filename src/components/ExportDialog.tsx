import { useEffect, useRef, useState, type FormEvent } from 'react'
import { exportExpenses, type ExportFormat } from '../data/expenseExport'
import { filterExpenses, months, type ExpenseFilters, type TrackerData } from '../data/expenses'
import { Icon } from './Icon'
import './ExportDialog.css'

type Props = {
  data: TrackerData
  years: string[]
  initialFilters: ExpenseFilters
  onClose: () => void
  onGenerated: (filename: string) => void
}

export function ExportDialog({ data, years, initialFilters, onClose, onGenerated }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [filters, setFilters] = useState(initialFilters)
  const [format, setFormat] = useState<ExportFormat>('pdf')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const rows = filterExpenses(data.expenses, filters)

  useEffect(() => { dialog.current?.showModal() }, [])

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !rows.length) return
    setBusy(true)
    setError('')
    try {
      const filename = await exportExpenses(format, filters, rows, data.categories)
      dialog.current?.close()
      onGenerated(filename)
    } catch {
      setError('Unable to generate the file. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <dialog className="export-dialog" ref={dialog} aria-labelledby="export-title" onClose={onClose} onCancel={event => { if (busy) event.preventDefault() }}>
    <header>
      <span className="export-symbol"><Icon name="download" /></span>
      <h2 id="export-title">Generate expense file</h2>
      <button className="export-close" type="button" aria-label="Close export dialog" disabled={busy} onClick={() => dialog.current?.close()}><Icon name="close" /></button>
    </header>
    <form onSubmit={generate}>
      <div className="export-body">
        <div className="export-filters">
          <div><label htmlFor="export-month">Month</label><div className="export-select with-icon">
            <Icon name="calendar" />
            <select id="export-month" value={filters.month} disabled={busy} onChange={e => setFilters({ ...filters, month: e.target.value })}>
              <option value="">All months</option>
              {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div></div>
          <div><label htmlFor="export-year">Year</label><div className="export-select">
            <select id="export-year" value={filters.year} disabled={busy} onChange={e => setFilters({ ...filters, year: e.target.value })}>
              <option value="">All years</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div></div>
          <div><label htmlFor="export-category">Category</label><div className="export-select">
            <select id="export-category" value={filters.categoryId} disabled={busy} onChange={e => setFilters({ ...filters, categoryId: e.target.value })}>
              <option value="">All categories</option>
              {data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div></div>
        </div>
        <fieldset disabled={busy}><legend>File format</legend><div className="export-formats">
          {(['xlsx', 'pdf'] as const).map(value => <label className="export-format" key={value}>
            <Icon name={value} />
            <span><strong>{value === 'xlsx' ? 'Excel' : 'PDF'}</strong><small>{value === 'xlsx' ? 'Spreadsheet · .xlsx' : 'Document · .pdf'}</small></span>
            <input type="radio" name="file-format" value={value} checked={format === value} onChange={() => setFormat(value)} />
          </label>)}
        </div></fieldset>
        {!rows.length && <p role="status">No expenses match these filters.</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <footer>
        <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="export-generate" disabled={busy || !rows.length}><Icon name="download" />{busy ? 'Generating…' : 'Generate file'}</button>
      </footer>
    </form>
  </dialog>
}
