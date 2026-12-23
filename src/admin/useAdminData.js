import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { withImage } from '../data/products.js'
import { useStore } from '../store/context.js'

const empty = { products: [], orders: [], messages: [], subscribers: [], promos: [] }

// Loads everything the panel needs in one request and exposes actions that write to the server.
export function useAdminData(token, onUnauthorized) {
  const { notify, refreshProducts } = useStore()
  const [data, setData] = useState(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const client = useMemo(() => api.admin(token), [token])

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) {
        onUnauthorized()
        return
      }
      notify(err.message)
      throw err
    },
    [notify, onUnauthorized],
  )

  const load = useCallback(async () => {
    try {
      const result = await client.data()
      setData({ ...result, products: result.products.map(withImage) })
      setError('')
    } catch (err) {
      if (err.status === 401) onUnauthorized()
      else setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [client, onUnauthorized])

  useEffect(() => {
    let alive = true
    client
      .data()
      .then((result) => {
        if (!alive) return
        setData({ ...result, products: result.products.map(withImage) })
        setError('')
      })
      .catch((err) => {
        if (!alive) return
        if (err.status === 401) onUnauthorized()
        else setError(err.message)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [client, onUnauthorized])

  // Runs an API call, then patches local state with `apply` (no full reload needed).
  const act = useCallback(
    async (call, apply, message) => {
      try {
        const result = await call()
        setData((d) => apply(d, result))
        if (message) notify(message, 'success')
        return result
      } catch (err) {
        return handleError(err)
      }
    },
    [handleError, notify],
  )

  const replace = (list, item, idKey = 'id') => list.map((x) => (x[idKey] === item[idKey] ? item : x))

  const actions = {
    reload: load,
    setOrderStatus: (id, status) =>
      act(() => client.setOrderStatus(id, status), (d, order) => ({ ...d, orders: replace(d.orders, order) }), `Order #${id} marked ${status.toLowerCase()}`),
    createProduct: async (fields) => {
      const created = await act(() => client.createProduct(fields), (d, p) => ({ ...d, products: [withImage(p), ...d.products] }), `${fields.name} is now live in the store`)
      refreshProducts()
      return created
    },
    updateProduct: async (id, fields, message) => {
      const updated = await act(() => client.updateProduct(id, fields), (d, p) => ({ ...d, products: replace(d.products, withImage(p)) }), message)
      refreshProducts()
      return updated
    },
    // Stock changes show at once; the server is updated in the background.
    setStock: async (id, stock) => {
      setData((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? { ...p, stock } : p)) }))
      try {
        await client.updateProduct(id, { stock })
        refreshProducts()
      } catch (err) {
        load()
        handleError(err)
      }
    },
    deleteProduct: async (product) => {
      await act(() => client.deleteProduct(product.id), (d) => ({ ...d, products: d.products.filter((p) => p.id !== product.id) }), `${product.name} removed`)
      refreshProducts()
    },
    setMessageRead: (id, read) => act(() => client.setMessageRead(id, read), (d, m) => ({ ...d, messages: replace(d.messages, m) })),
    deleteMessage: (id) => act(() => client.deleteMessage(id), (d) => ({ ...d, messages: d.messages.filter((m) => m.id !== id) }), 'Message deleted'),
    deleteSubscriber: (email) =>
      act(() => client.deleteSubscriber(email), (d) => ({ ...d, subscribers: d.subscribers.filter((s) => s.email !== email) }), `${email} unsubscribed`),
    createPromo: (code, percent) => act(() => client.createPromo(code, percent), (d, p) => ({ ...d, promos: [p, ...d.promos] }), `Code ${code.toUpperCase()} created`),
    setPromoActive: (code, active) =>
      act(
        () => client.setPromoActive(code, active),
        (d, p) => ({ ...d, promos: d.promos.map((x) => (x.code === p.code ? { ...x, active: p.active } : x)) }),
        `${code} ${active ? 'turned on' : 'paused'}`,
      ),
    deletePromo: (code) => act(() => client.deletePromo(code), (d) => ({ ...d, promos: d.promos.filter((p) => p.code !== code) }), `Code ${code} deleted`),
  }

  return { ...data, loading, error, actions }
}
