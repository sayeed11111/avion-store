import { useState } from 'react'
import sunlitRoom from '../assets/sunlit-room.png'
import Dropdown from '../components/Dropdown.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { ActiveFilters } from '../components/FilterPanel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import SortSelect from '../components/SortSelect.jsx'
import { filterGroups, useFilters } from '../filters.js'
import { useStore } from '../store/context.js'

const PAGE = 4

const labels = { categories: 'Category', types: 'Product type', prices: 'Price', designers: 'Studio' }
const empty = { categories: 'All', types: 'All', prices: 'Any', designers: 'All' }

// "All products" — banner, checkbox dropdown filters, sort and "Load more".
export default function Shop() {
  const { products } = useStore()
  const f = useFilters(products)
  const [visible, setVisible] = useState(PAGE)
  const [loading, setLoading] = useState(false)

  const shown = f.list.slice(0, visible)

  const loadMore = () => {
    setLoading(true)
    setTimeout(() => {
      setVisible((v) => v + PAGE)
      setLoading(false)
    }, 450)
  }

  return (
    <div className="container">
      <section className="shop-banner zoom">
        <img src={sunlitRoom} alt="" />
        <h1>All products</h1>
      </section>

      <div className="toolbar">
        <div className="toolbar-filters">
          {filterGroups.map((g) => (
            <Dropdown
              key={g.key}
              multiple
              label={labels[g.key]}
              emptyLabel={empty[g.key]}
              value={f.filters[g.key]}
              options={g.options}
              counts={f.counts[g.key]}
              onChange={(v) => {
                f.toggle(g.key, v)
                setVisible(PAGE)
              }}
              onClear={() => f.clearGroup(g.key)}
            />
          ))}
          <button
            type="button"
            className={`pill ${f.filters.inStock ? 'is-active' : ''}`}
            aria-pressed={f.filters.inStock}
            onClick={() => f.setStock(!f.filters.inStock)}
          >
            In stock
          </button>
        </div>
        <SortSelect value={f.filters.sort} onChange={f.setSort} />
      </div>

      <ActiveFilters f={f} />

      {shown.length ? (
        <div className="grid-4 shop-grid">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % PAGE) * 90}>
              <ProductCard product={p} variant="stack" ratio="3 / 4" />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState onReset={f.reset} />
      )}

      <div className="load-more">
        <p className="muted">
          Showing {shown.length} of {f.list.length} pieces
        </p>
        {visible < f.list.length && (
          <button type="button" className="btn btn-soft" onClick={loadMore} disabled={loading}>
            {loading ? <span className="spinner" aria-hidden /> : null}
            {loading ? 'Loading…' : 'Load more pieces'}
          </button>
        )}
      </div>
    </div>
  )
}
