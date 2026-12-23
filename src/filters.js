import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categories, designers, priceRanges, productTypes } from './data/products.js'
import { sortProducts } from './utils.js'

// Checkbox groups shared by every catalog page. `param` is the name in the URL.
export const filterGroups = [
  { key: 'categories', param: 'category', title: 'Category', options: categories.map((c) => ({ value: c.slug, label: c.pill })) },
  { key: 'types', param: 'type', title: 'Product type', options: productTypes.map((t) => ({ value: t.slug, label: t.label })) },
  { key: 'prices', param: 'price', title: 'Price', options: priceRanges.map((r) => ({ value: r.slug, label: r.label })) },
  { key: 'designers', param: 'designer', title: 'Designer', options: designers.map((d) => ({ value: d, label: d })) },
]

const matchers = {
  categories: (p, values) => values.some((v) => p.categories.includes(v)),
  types: (p, values) => values.includes(p.type),
  prices: (p, values) =>
    values.some((v) => {
      const r = priceRanges.find((x) => x.slug === v)
      return r && p.price >= r.min && p.price < r.max
    }),
  designers: (p, values) => values.includes(p.designer),
}

function passes(product, filters, skip) {
  for (const g of filterGroups) {
    if (g.key === skip) continue
    const values = filters[g.key]
    if (values.length && !matchers[g.key](product, values)) return false
  }
  if (filters.inStock && product.stock <= 0) return false
  return true
}

/*
  Filter state lives in the URL (?category=ceramics,tables&price=0-150&stock=1&sort=price-asc),
  so links from the header and footer open a page already filtered, and Back works.
*/
export function useFilters(products) {
  const [params, setParams] = useSearchParams()

  const filters = useMemo(() => {
    const read = (name) => (params.get(name) ?? '').split(',').filter(Boolean)
    const state = { inStock: params.get('stock') === '1', sort: params.get('sort') ?? 'featured' }
    filterGroups.forEach((g) => {
      state[g.key] = read(g.param)
    })
    return state
  }, [params])

  const write = (mutate) => {
    const next = new URLSearchParams(params)
    mutate(next)
    setParams(next, { replace: true })
  }

  const toggle = (key, value) => {
    const group = filterGroups.find((g) => g.key === key)
    const current = filters[key]
    const values = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    write((n) => (values.length ? n.set(group.param, values.join(',')) : n.delete(group.param)))
  }

  const setOnly = (key, value) => {
    const group = filterGroups.find((g) => g.key === key)
    write((n) => (value ? n.set(group.param, value) : n.delete(group.param)))
  }

  const setStock = (on) => write((n) => (on ? n.set('stock', '1') : n.delete('stock')))
  const setSort = (sort) => write((n) => (sort && sort !== 'featured' ? n.set('sort', sort) : n.delete('sort')))
  const clearGroup = (key) => setOnly(key, '')
  const reset = () =>
    write((n) => {
      filterGroups.forEach((g) => n.delete(g.param))
      n.delete('stock')
    })

  const list = useMemo(() => sortProducts(products.filter((p) => passes(p, filters)), filters.sort), [products, filters])

  // How many pieces each checkbox would show, given the other groups' choices.
  const counts = useMemo(() => {
    const out = {}
    filterGroups.forEach((g) => {
      const pool = products.filter((p) => passes(p, filters, g.key))
      out[g.key] = Object.fromEntries(g.options.map((o) => [o.value, pool.filter((p) => matchers[g.key](p, [o.value])).length]))
    })
    return out
  }, [products, filters])

  const activeChips = [
    ...filterGroups.flatMap((g) =>
      filters[g.key].map((v) => ({ key: g.key, value: v, label: g.options.find((o) => o.value === v)?.label ?? v })),
    ),
    ...(filters.inStock ? [{ key: 'inStock', value: '1', label: 'In stock' }] : []),
  ]

  const removeChip = (chip) => (chip.key === 'inStock' ? setStock(false) : toggle(chip.key, chip.value))

  return { filters, list, counts, toggle, setOnly, setStock, setSort, clearGroup, reset, activeChips, removeChip }
}
