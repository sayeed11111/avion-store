import { Link } from 'react-router-dom'
import { useStore } from '../store/context.js'
import { formatPrice } from '../utils.js'
import { PlusIcon } from './Icons.jsx'

/*
  variant:
  - "row"    name and price on one line (home, catalog, related)
  - "stack"  name with price under it (All products)
  - "add"    compact card with an "Add to bag" button (editions)
*/
export default function ProductCard({ product, variant = 'row', subtitle = false, ratio = '4 / 3', quickAdd = true }) {
  const { addToCart } = useStore()
  const soldOut = product.stock <= 0

  const add = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!soldOut) addToCart(product)
  }

  return (
    <Link to={`/product/${product.id}`} className={`product-card product-card--${variant}`}>
      <div className="product-media zoom" style={{ aspectRatio: ratio }}>
        <img src={product.image} alt={product.name} loading="lazy" draggable="false" />
        {soldOut && <span className="product-flag">Sold out</span>}
        {!soldOut && product.stock <= 3 && <span className="product-flag is-low">Only {product.stock} left</span>}
        {quickAdd && variant !== 'add' && !soldOut && (
          <button type="button" className="quick-add" onClick={add} aria-label={`Add ${product.name} to bag`}>
            <PlusIcon width={16} height={16} />
            <span>Add</span>
          </button>
        )}
      </div>
      <div className="product-info">
        {variant === 'stack' ? (
          <>
            <h3>{product.name}</h3>
            <span className="price">{formatPrice(product.price)}</span>
          </>
        ) : (
          <>
            <div className="product-line">
              <h3>{product.name}</h3>
              <span className="price">{formatPrice(product.price)}</span>
            </div>
            {subtitle && <p className="product-sub">{product.material}</p>}
          </>
        )}
        {variant === 'add' && (
          <button type="button" className="btn btn-soft btn-sm btn-block add-btn" onClick={add} disabled={soldOut}>
            {soldOut ? 'Sold out' : 'Add to bag'}
          </button>
        )}
      </div>
    </Link>
  )
}
