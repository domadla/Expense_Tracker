import { useId, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'
import './ExpenseDateField.css'

type Props = { value: string; disabled: boolean; onChange: (date: string) => void }

export function ExpenseDateField({ value, disabled, onChange }: Props) {
  const id = useId()
  const calendar = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const selected = value ? new Date(value + 'T12:00:00') : undefined

  function choose(day: Date) {
    onChange(day.toLocaleDateString('sv-SE'))
    calendar.current?.hidePopover()
    trigger.current?.focus()
  }

  return <div className="expense-date">
    <label htmlFor={id}>Date</label>
    <div className="expense-date-control">
      <input id={id} type="date" name="date" required disabled={disabled} value={value} onChange={e => onChange(e.target.value)} />
      <button ref={trigger} type="button" popoverTarget={id + '-calendar'} aria-label="Choose expense date" aria-haspopup="dialog" aria-expanded={open} disabled={disabled}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18" />
        </svg>
      </button>
    </div>
    <div ref={calendar} id={id + '-calendar'} className="expense-calendar" popover="auto" role="dialog" aria-label="Choose expense date"
      onToggle={event => setOpen(event.newState === 'open')}>
      {open && <DayPicker mode="single" required autoFocus defaultMonth={selected} selected={selected} onSelect={choose} navLayout="around" />}
      <button className="calendar-today" type="button" onClick={() => choose(new Date())}>Today</button>
    </div>
  </div>
}
