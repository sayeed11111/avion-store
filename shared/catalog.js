// Shared by the storefront (src/) and the API (server/). No images here: only `imageKey`,
// which the storefront maps to the real picture in src/data/products.js.

// Top navigation and "All pieces" pills use these.
export const categories = [
  { slug: 'plant-pots', label: 'Plant pots', pill: 'Plant pots' },
  { slug: 'ceramics', label: 'Ceramics', pill: 'Ceramics' },
  { slug: 'tables', label: 'Tables', pill: 'Tables' },
  { slug: 'chairs', label: 'Chairs', pill: 'Chairs & Sofas' },
  { slug: 'crockery', label: 'Crockery', pill: 'Crockery' },
  { slug: 'lighting', label: 'Lighting', pill: 'Lighting' },
]

export const productTypes = [
  { slug: 'furniture', label: 'Furniture' },
  { slug: 'homeware', label: 'Homeware' },
  { slug: 'sofas', label: 'Sofas' },
  { slug: 'lighting', label: 'Light fittings' },
]

export const priceRanges = [
  { slug: '0-150', label: 'Under £150', min: 0, max: 150 },
  { slug: '150-300', label: '£150 – £300', min: 150, max: 300 },
  { slug: '300-600', label: '£300 – £600', min: 300, max: 600 },
  { slug: '600+', label: '£600 and above', min: 600, max: Infinity },
]

export const designers = ['Robert Smith', 'Liam Gallagher', 'Biggie Smalls']

export const sortOptions = [
  { slug: 'featured', label: 'Featured' },
  { slug: 'popular', label: 'Most popular' },
  { slug: 'new', label: 'Newest' },
  { slug: 'price-asc', label: 'Price: low to high' },
  { slug: 'price-desc', label: 'Price: high to low' },
  { slug: 'name', label: 'Name A–Z' },
]

export const baseProducts = [
  {
    id: 'dandy-chair',
    name: 'The Dandy Chair',
    price: 250,
    imageKey: 'dandyChair',
    categories: ['chairs'],
    type: 'furniture',
    designer: 'Robert Smith',
    material: 'European oak & leather',
    short: 'European oak frame with cognac leather upholstery.',
    description:
      'A timeless lounge chair crafted from solid European oak with hand-stitched cognac leather. Wide armrests, a gently reclined back and a seat that softens with age make it the quiet hero of any reading corner.',
    dims: { height: '78cm', width: '64cm', depth: '72cm' },
    stock: 12,
    added: 8,
    popularity: 98,
  },
  {
    id: 'rustic-vase-set',
    name: 'Rustic Vase Set',
    price: 155,
    imageKey: 'rusticVase',
    categories: ['ceramics', 'crockery'],
    type: 'homeware',
    designer: 'Liam Gallagher',
    material: 'Kiln-fired terracotta',
    short: 'Trio of hand-thrown stoneware vessels.',
    description:
      'Three hand-thrown terracotta stoneware vessels, each fired twice in our partner kiln. Small variations in glaze and form mean no two sets are ever quite the same.',
    dims: { height: '32cm', width: '18cm', depth: '18cm' },
    stock: 4,
    added: 6,
    popularity: 91,
  },
  {
    id: 'nordic-oak-table',
    name: 'Nordic Oak Table',
    price: 640,
    imageKey: 'nordicTable',
    categories: ['tables'],
    type: 'furniture',
    designer: 'Robert Smith',
    material: 'Solid oiled oak',
    short: 'Seats six, finished in hand-rubbed oil.',
    description:
      'A generous dining table in solid oiled oak with softly rounded edges and tapered legs. Built with traditional mortise-and-tenon joinery to last for generations.',
    dims: { height: '75cm', width: '180cm', depth: '90cm' },
    stock: 2,
    added: 7,
    popularity: 84,
  },
  {
    id: 'silky-vase',
    name: 'The Silky Vase',
    price: 125,
    imageKey: 'silkyVase',
    categories: ['ceramics'],
    type: 'homeware',
    designer: 'Biggie Smalls',
    material: 'Matte cream stoneware',
    short: 'Fluted rim, matte cream glaze.',
    description:
      'A tall stoneware vase with a hand-pinched fluted rim and a silky matte cream glaze. Beautiful with dried stems or simply on its own.',
    dims: { height: '38cm', width: '16cm', depth: '16cm' },
    stock: 5,
    added: 5,
    popularity: 88,
  },
  {
    id: 'lucy-lamp',
    name: 'The Lucy Lamp',
    price: 399,
    imageKey: 'lucyLamp',
    categories: ['lighting'],
    type: 'lighting',
    designer: 'Biggie Smalls',
    material: 'Brushed brass & linen',
    short: 'Brushed brass stem, pleated linen shade.',
    description:
      'A sculptural table lamp with a brushed brass stem and a hand-pleated linen shade that casts a warm, diffused glow across the room.',
    dims: { height: '58cm', width: '36cm', depth: '36cm' },
    stock: 6,
    added: 4,
    popularity: 90,
  },
  {
    id: 'poplar-suede-sofa',
    name: 'The Poplar Suede Sofa',
    price: 980,
    imageKey: 'poplarSofa',
    categories: ['chairs'],
    type: 'sofas',
    designer: 'Liam Gallagher',
    material: 'Terracotta suede',
    short: 'Three-seater in warm terracotta suede.',
    description:
      'A deep, low three-seater upholstered in warm terracotta suede over a kiln-dried hardwood frame. Feather-wrapped cushions invite long, lazy afternoons.',
    dims: { height: '82cm', width: '210cm', depth: '92cm' },
    stock: 3,
    added: 3,
    popularity: 95,
  },
  {
    id: 'terracotta-planter-duo',
    name: 'Terracotta Planter Duo',
    price: 95,
    imageKey: 'planterDuo',
    categories: ['plant-pots', 'ceramics'],
    type: 'homeware',
    designer: 'Liam Gallagher',
    material: 'Hand-thrown terracotta',
    short: 'Two unglazed planters with saucers.',
    description:
      'A pair of unglazed terracotta planters, thrown by hand and left raw so roots can breathe. Supplied with matching drip saucers.',
    dims: { height: '24cm', width: '22cm', depth: '22cm' },
    stock: 14,
    added: 2,
    popularity: 79,
  },
  {
    id: 'atelier-oak-bench',
    name: 'Atelier Oak Bench',
    price: 420,
    imageKey: 'studio',
    categories: ['tables'],
    type: 'furniture',
    designer: 'Robert Smith',
    material: 'Reclaimed workshop oak',
    short: 'Made from reclaimed workshop oak.',
    description:
      'Built from reclaimed oak boards salvaged from our own London atelier, this sturdy bench carries the marks of years of making.',
    dims: { height: '46cm', width: '140cm', depth: '38cm' },
    stock: 5,
    added: 1,
    popularity: 76,
  },
]

export function categoryLabel(product) {
  const slug = product.categories?.[0]
  return categories.find((c) => c.slug === slug)?.pill ?? 'Studio piece'
}

export const orderStatuses = ['Processing', 'Shipped', 'Delivered']
