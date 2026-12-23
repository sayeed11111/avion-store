import EmptyState from '../components/EmptyState.jsx'
import FilterPanel, { ActiveFilters } from '../components/FilterPanel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import SortSelect from '../components/SortSelect.jsx'
import { useFilters } from '../filters.js'
import { useStore } from '../store/context.js'

// "All studio pieces" — sidebar with checkbox filters, like the Figma frame.
export default function StudioPieces() {
  const { products } = useStore()
  const f = useFilters(products)

  return (
    <div className="container">
      <section className="card page-intro">
        <div>
          <span className="eyebrow">All Products</span>
          <h1>All studio pieces</h1>
        </div>
        <div className="intro-side">
          <p className="muted intro-count">
            Showing {f.list.length} of {products.length} pieces
          </p>
          <SortSelect value={f.filters.sort} onChange={f.setSort} />
        </div>
      </section>

      <div className="studio-layout">
        <FilterPanel f={f} groups={['types', 'prices', 'designers', 'categories']} />
        <div>
          <ActiveFilters f={f} />
          {f.list.length ? (
            <div className="grid-3 studio-grid">
              {f.list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90} variant="zoom-in">
                  <ProductCard product={p} ratio="4 / 3" />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState onReset={f.reset} />
          )}
        </div>
      </div>
    </div>
  )
}
