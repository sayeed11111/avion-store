import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/context.js'
import { formatPrice } from '../utils.js'
import { CloseIcon, SearchIcon } from './Icons.jsx'

export default function SearchOverlay({ open, onClose }) {
  const { products } = useStore()
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products.slice(0, 5)
    return products.filter((p) =>
      [p.name, p.material, p.designer, ...p.categories].join(' ').toLowerCase().includes(q),
    )
  }, [products, query])

  const close = useCallback(() => {
    onClose()
    // Clear after the fade-out so the list does not jump while closing.
    setTimeout(() => {
      setQuery('')
      setActive(0)
    }, 300)
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => inputRef.current?.focus(), 60)
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close])

  const go = (product) => {
    close()
    navigate(`/product/${product.id}`)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      go(results[active])
    }
  }

  return (
    <div className={`overlay search-overlay ${open ? 'is-open' : ''}`} onClick={close} aria-hidden={!open}>
      <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search pieces" onClick={(e) => e.stopPropagation()}>
        <div className="field search-field">
          <SearchIcon />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Search chairs, vases, lamps…"
            aria-label="Search"
            tabIndex={open ? 0 : -1}
          />
          <button type="button" className="icon-btn" onClick={close} aria-label="Close search" tabIndex={open ? 0 : -1}>
            <CloseIcon />
          </button>
        </div>
        <p className="search-hint muted">{query ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Popular pieces'}</p>
        <ul className="search-results">
          {results.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                className={i === active ? 'is-active' : ''}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(p)}
                tabIndex={open ? 0 : -1}
              >
                <img src={p.image} alt="" />
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.material}</small>
                </span>
                <em>{formatPrice(p.price)}</em>
              </button>
            </li>
          ))}
          {!results.length && <li className="search-empty">Nothing found for “{query}”. Try “oak” or “vase”.</li>}
        </ul>
      </div>
    </div>
  )
}
