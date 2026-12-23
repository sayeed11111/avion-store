import { useId, useState } from 'react'
import { ChevronDown } from './Icons.jsx'

// items: [{ title, content }]. The first one starts open.
export default function Accordion({ items, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()

  return (
    <div className="accordion">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.title} className={`acc-item ${isOpen ? 'is-open' : ''}`}>
            <h3>
              <button
                type="button"
                id={`${id}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-p${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {item.title}
                <ChevronDown width={16} height={16} />
              </button>
            </h3>
            <div className="acc-panel" id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-h${i}`}>
              <div className="acc-inner">{item.content}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
