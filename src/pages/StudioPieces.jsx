import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilterIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { designers, priceRanges, productTypes } from '../data/products.js'
import { useStore } from '../store/context.js'
import EmptyState from '../components/EmptyState.jsx'

// "All studio pieces" — sidebar with checkbox / radio filters.
export default function StudioPieces() {
  const { products } = useStore()
  const [params] = useSearchParams()
  const [types, setTypes] = useState(() => (params.get('type') ? [params.get('type')] : []))
  const [price, setPrice] = useState('')
  const [picked, setPicked] = useState([])
  const [panelOpen, setPanelOpen] = useState(false)

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

  const reset = () => {
    setTypes([])
    setPrice('')
    setPicked([])
  }

  const list = useMemo(() => {
    const range = priceRanges.find((r) => r.slug === price)
    return products.filter(
      (p) =>
        (!types.length || types.includes(p.type)) &&
        (!picked.length || picked.includes(p.designer)) &&
        (!range || (p.price >= range.min && p.price < range.max)),
    )
  }, [products, types, price, picked])

  const activeCount = types.length + picked.length + (price ? 1 : 0)

  return (
    <div className="container">
      <section className="card page-intro">
        <div>
          <span className="eyebrow">All Products</span>
          <h1>All studio pieces</h1>
        </div>
        <p className="muted intro-count">
          Showing {list.length} of {products.length} pieces
        </p>
      </section>

      <div className="studio-layout">
        <aside className={`card filters ${panelOpen ? 'is-open' : ''}`}>
          <div className="filters-head">
            <button type="button" className="filters-toggle" onClick={() => setPanelOpen((v) => !v)} aria-expanded={panelOpen}>
              <FilterIcon />
              <h2>Filters</h2>
              {activeCount > 0 && <span className="count-dot">{activeCount}</span>}
            </button>
            <button type="button" className="reset-link" onClick={reset} disabled={!activeCount}>
              Reset
            </button>
          </div>

          <div className="filters-body">
            <fieldset>
              <legend>Product type</legend>
              {productTypes.map((t) => (
                <label key={t.slug} className="check">
                  <input type="checkbox" checked={types.includes(t.slug)} onChange={() => toggle(types, setTypes, t.slug)} />
                  <span className="box" />
                  {t.label}
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend>Price</legend>
              {priceRanges.map((r) => (
                <label key={r.slug} className="check radio">
                  <input type="radio" name="price" checked={price === r.slug} onChange={() => setPrice(r.slug)} onClick={() => price === r.slug && setPrice('')} />
                  <span className="box" />
                  {r.label}
                </label>
              ))}
            </fieldset>

            <fieldset>
              <legend>Designer</legend>
              {designers.map((d) => (
                <label key={d} className="check">
                  <input type="checkbox" checked={picked.includes(d)} onChange={() => toggle(picked, setPicked, d)} />
                  <span className="box" />
                  {d}
                </label>
              ))}
            </fieldset>
          </div>
        </aside>

        <div>
          {list.length ? (
            <div className="grid-3 studio-grid">
              {list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90} variant="zoom-in">
                  <ProductCard product={p} ratio="4 / 3" />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState onReset={reset} />
          )}
        </div>
      </div>
    </div>
  )
}
