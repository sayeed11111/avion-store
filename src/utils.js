export const formatPrice = (value) => '£' + Math.round(value).toLocaleString('en-GB')

export function sortProducts(list, sort) {
  const items = [...list]
  switch (sort) {
    case 'price-asc':
      return items.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return items.sort((a, b) => b.price - a.price)
    case 'name':
      return items.sort((a, b) => a.name.localeCompare(b.name))
    case 'new':
      return items.sort((a, b) => b.added - a.added)
    case 'popular':
      return items.sort((a, b) => b.popularity - a.popularity)
    default:
      return items
  }
}

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
