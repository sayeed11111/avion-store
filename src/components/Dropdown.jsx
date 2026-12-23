import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ChevronDown } from './Icons.jsx'

/*
  Pill button with a pop-over list, e.g. "Price: Any ▾".
  - single: `value` is a string, picking an option closes the list (used for sorting)
  - multiple: `value` is an array, options are checkboxes and the list stays open
*/
export default function Dropdown({ label, value, options, onChange, multiple = false, counts, align = 'left', emptyLabel = 'All', onClear }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const selected = multiple ? value : [value]
  const hasValue = multiple ? value.length > 0 : false
  let summary
  if (multiple) {
    summary = !value.length ? emptyLabel : value.length === 1 ? options.find((o) => o.value === value[0])?.label : `${value.length} selected`
  } else {
    summary = options.find((o) => o.value === value)?.label ?? options[0]?.label
  }

  return (
    <div className={`dropdown ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className={`pill dropdown-btn ${hasValue ? 'has-value' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="muted">{label}:</span> {summary}
        <ChevronDown width={14} height={14} />
      </button>
      <ul className={`dropdown-menu align-${align}`} role="listbox" aria-label={label} aria-multiselectable={multiple || undefined}>
        {options.map((o) => {
          const isOn = selected.includes(o.value)
          const count = counts?.[o.value]
          return (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={isOn}
                tabIndex={open ? 0 : -1}
                className={multiple && !isOn && count === 0 ? 'is-empty' : ''}
                onClick={() => {
                  onChange(o.value)
                  if (!multiple) setOpen(false)
                }}
              >
                {multiple && <span className={`box ${isOn ? 'is-on' : ''}`} aria-hidden />}
                <span className="option-label">{o.label}</span>
                {multiple && count !== undefined && <span className="check-count">{count}</span>}
                {!multiple && isOn && <CheckIcon width={14} height={14} />}
              </button>
            </li>
          )
        })}
        {multiple && hasValue && onClear && (
          <li className="dropdown-foot">
            <button type="button" tabIndex={open ? 0 : -1} onClick={onClear}>
              Clear
            </button>
          </li>
        )}
      </ul>
    </div>
  )
}
