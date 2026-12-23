import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api.js'
import { baseProducts, withImage } from '../data/products.js'
import { StoreContext } from './context.js'

function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [key, value])
  return [value, setValue]
}

export function StoreProvider({ children }) {
  // The catalog comes from the server; the built-in list shows until it answers.
  const [products, setProducts] = useState(baseProducts)
  const [catalogReady, setCatalogReady] = useState(false)
  // The bag stays in this browser only.
  const [cart, setCart] = usePersistentState('avion.cart', [])
  const [promo, setPromo] = usePersistentState('avion.promo', null)
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const refreshProducts = useCallback(async () => {
    try {
      const list = await api.products()
      setProducts(list.map(withImage))
    } catch {
      /* keep the built-in list if the server cannot be reached */
    } finally {
      setCatalogReady(true)
    }
  }, [])

  useEffect(() => {
    let alive = true
    api
      .products()
      .then((list) => alive && setProducts(list.map(withImage)))
      .catch(() => {})
      .finally(() => alive && setCatalogReady(true))
    return () => {
      alive = false
    }
  }, [])

  const getProduct = useCallback((id) => products.find((p) => p.id === id), [products])

  const notify = useCallback((message, tone = 'default') => {
    const id = ++toastId.current
    setToasts((list) => [...list, { id, message, tone }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3600)
  }, [])

  const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const addToCart = useCallback(
    (product, qty = 1) => {
      setCart((items) => {
        const found = items.find((i) => i.id === product.id)
        if (found) return items.map((i) => (i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, 99) } : i))
        return [...items, { id: product.id, qty }]
      })
      notify(`${product.name} added to your bag`, 'success')
    },
    [setCart, notify],
  )

  const setQty = useCallback(
    (id, qty) => setCart((items) => (qty <= 0 ? items.filter((i) => i.id !== id) : items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, 99) } : i)))),
    [setCart],
  )

  const removeFromCart = useCallback((id) => setCart((items) => items.filter((i) => i.id !== id)), [setCart])

  const cartLines = useMemo(
    () => cart.map((line) => ({ ...line, product: products.find((p) => p.id === line.id) })).filter((line) => line.product),
    [cart, products],
  )
  const cartCount = cartLines.reduce((sum, l) => sum + l.qty, 0)
  const subtotal = cartLines.reduce((sum, l) => sum + l.qty * l.product.price, 0)
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0
  const total = subtotal - discount

  const applyPromo = useCallback(
    async (code) => {
      const result = await api.checkPromo(code)
      setPromo(result)
      return result
    },
    [setPromo],
  )
  const clearPromo = useCallback(() => setPromo(null), [setPromo])

  // Sends the bag to the server. The server re-checks prices, stock and the promo code.
  const checkout = useCallback(
    async ({ name, email, address }) => {
      const order = await api.createOrder({
        customer: name,
        email,
        address,
        items: cartLines.map((l) => ({ id: l.id, qty: l.qty })),
        promo: promo?.code,
      })
      setCart([])
      setPromo(null)
      refreshProducts()
      return order
    },
    [cartLines, promo, setCart, setPromo, refreshProducts],
  )

  const value = {
    products,
    catalogReady,
    refreshProducts,
    getProduct,
    cartLines,
    cartCount,
    subtotal,
    discount,
    total,
    promo,
    applyPromo,
    clearPromo,
    addToCart,
    setQty,
    removeFromCart,
    checkout,
    toasts,
    notify,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
