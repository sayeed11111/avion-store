import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ChevronDown } from './Icons.jsx'

// Filter button with a pop-over list: "Category: All ▾"
export default function Dropdown({ label, value, options, onChange, align = 'left' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = options.find((o) => o.value === value) ?? options[0]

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

  return (
    <div className={`dropdown ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className={`pill dropdown-btn ${value ? 'has-value' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="muted">{label}:</span> {current.label}
        <ChevronDown width={14} height={14} />
      </button>
      <ul className={`dropdown-menu align-${align}`} role="listbox" aria-label={label}>
        {options.map((o) => (
          <li key={o.value || 'all'}>
            <button
              type="button"
              role="option"
              aria-selected={o.value === value}
              tabIndex={open ? 0 : -1}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
              {o.value === value && <CheckIcon width={14} height={14} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
