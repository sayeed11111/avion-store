import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { baseProducts } from '../data/products.js'
import { baseOrders } from '../data/orders.js'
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
  // Pieces added from the admin panel, and stock changes made there.
  const [customProducts, setCustomProducts] = usePersistentState('avion.customProducts', [])
  const [stockOverrides, setStockOverrides] = usePersistentState('avion.stock', {})
  const [removedIds, setRemovedIds] = usePersistentState('avion.removed', [])
  const [cart, setCart] = usePersistentState('avion.cart', [])
  const [placedOrders, setPlacedOrders] = usePersistentState('avion.orders', [])
  const [statusOverrides, setStatusOverrides] = usePersistentState('avion.orderStatus', {})
  const [toasts, setToasts] = useState([])
  const toastId = useRef(0)

  const products = useMemo(
    () =>
      [...customProducts, ...baseProducts]
        .filter((p) => !removedIds.includes(p.id))
        .map((p) => (p.id in stockOverrides ? { ...p, stock: stockOverrides[p.id] } : p)),
    [customProducts, removedIds, stockOverrides],
  )

  const getProduct = useCallback((id) => products.find((p) => p.id === id), [products])

  const notify = useCallback((message, tone = 'default') => {
    const id = ++toastId.current
    setToasts((list) => [...list, { id, message, tone }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3200)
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
    () =>
      cart
        .map((line) => ({ ...line, product: products.find((p) => p.id === line.id) }))
        .filter((line) => line.product),
    [cart, products],
  )
  const cartCount = cartLines.reduce((sum, l) => sum + l.qty, 0)
  const subtotal = cartLines.reduce((sum, l) => sum + l.qty * l.product.price, 0)

  const orders = useMemo(
    () =>
      [...placedOrders, ...baseOrders].map((o) => (o.id in statusOverrides ? { ...o, status: statusOverrides[o.id] } : o)),
    [placedOrders, statusOverrides],
  )

  const checkout = useCallback(
    (customer) => {
      if (!cartLines.length) return null
      const allIds = [...placedOrders, ...baseOrders].map((o) => Number(o.id.replace('AV-', '')))
      const id = 'AV-' + (Math.max(...allIds) + 1)
      const piece =
        cartLines.length === 1 ? cartLines[0].product.name : `${cartLines[0].product.name} + ${cartLines.length - 1} more`
      const order = { id, customer, piece, status: 'Processing', total: subtotal, date: new Date().toISOString().slice(0, 10) }
      setPlacedOrders((list) => [order, ...list])
      setStockOverrides((map) => {
        const next = { ...map }
        cartLines.forEach((l) => {
          next[l.id] = Math.max(0, l.product.stock - l.qty)
        })
        return next
      })
      setCart([])
      return order
    },
    [cartLines, placedOrders, subtotal, setPlacedOrders, setStockOverrides, setCart],
  )

  const setOrderStatus = useCallback(
    (id, status) => setStatusOverrides((map) => ({ ...map, [id]: status })),
    [setStatusOverrides],
  )

  const addProduct = useCallback(
    (product) => setCustomProducts((list) => [product, ...list]),
    [setCustomProducts],
  )

  const setStock = useCallback(
    (id, stock) => setStockOverrides((map) => ({ ...map, [id]: Math.max(0, stock) })),
    [setStockOverrides],
  )

  const removeProduct = useCallback(
    (id) => {
      setRemovedIds((list) => [...list, id])
      setCart((items) => items.filter((i) => i.id !== id))
    },
    [setRemovedIds, setCart],
  )

  const value = {
    products,
    getProduct,
    cartLines,
    cartCount,
    subtotal,
    addToCart,
    setQty,
    removeFromCart,
    checkout,
    orders,
    setOrderStatus,
    addProduct,
    setStock,
    removeProduct,
    toasts,
    notify,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

