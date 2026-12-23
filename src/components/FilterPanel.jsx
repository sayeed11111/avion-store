import { useState } from 'react'
import { filterGroups } from '../filters.js'
import { CloseIcon, FilterIcon } from './Icons.jsx'

// Sidebar with checkbox filters. On phones it folds into a "Filters" button.
export default function FilterPanel({ f, groups = filterGroups.map((g) => g.key) }) {
  const [open, setOpen] = useState(false)
  const activeCount = f.activeChips.length

  return (
    <aside className={`card filters ${open ? 'is-open' : ''}`}>
      <div className="filters-head">
        <button type="button" className="filters-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <FilterIcon />
          <h2>Filters</h2>
          {activeCount > 0 && <span className="count-dot">{activeCount}</span>}
        </button>
        <button type="button" className="reset-link" onClick={f.reset} disabled={!activeCount}>
          Reset
        </button>
      </div>

      <div className="filters-body">
        {filterGroups
          .filter((g) => groups.includes(g.key))
          .map((g) => (
            <fieldset key={g.key}>
              <legend>{g.title}</legend>
              {g.options.map((o) => {
                const checked = f.filters[g.key].includes(o.value)
                const count = f.counts[g.key][o.value]
                return (
                  <label key={o.value} className={`check ${!checked && count === 0 ? 'is-empty' : ''}`}>
                    <input type="checkbox" checked={checked} onChange={() => f.toggle(g.key, o.value)} />
                    <span className="box" />
                    <span className="check-label">{o.label}</span>
                    <span className="check-count">{count}</span>
                  </label>
                )
              })}
            </fieldset>
          ))}

        <fieldset>
          <legend>Availability</legend>
          <label className="switch">
            <input type="checkbox" checked={f.filters.inStock} onChange={(e) => f.setStock(e.target.checked)} />
            <span className="switch-track" />
            In stock only
          </label>
        </fieldset>
      </div>
    </aside>
  )
}

// Row of removable chips for the filters that are on.
export function ActiveFilters({ f }) {
  if (!f.activeChips.length) return null
  return (
    <div className="chips" aria-label="Active filters">
      {f.activeChips.map((chip) => (
        <button key={chip.key + chip.value} type="button" className="chip" onClick={() => f.removeChip(chip)}>
          {chip.label}
          <CloseIcon width={12} height={12} />
        </button>
      ))}
      <button type="button" className="chip-clear" onClick={f.reset}>
        Clear all
      </button>
    </div>
  )
}
