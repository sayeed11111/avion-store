import dandyChair from '../assets/dandy-chair.png'
import lucyLamp from '../assets/lucy-lamp.png'
import nordicTable from '../assets/nordic-table.png'
import planterDuo from '../assets/planter-duo.png'
import poplarSofa from '../assets/poplar-sofa.png'
import rusticVase from '../assets/rustic-vase.png'
import silkyVase from '../assets/silky-vase.png'
import studio from '../assets/studio.png'
import { baseProducts as rawProducts } from '../../shared/catalog.js'

export * from '../../shared/catalog.js'

// Photo picker in the admin panel uses these keys; products store only the key.
export const productImages = { dandyChair, rusticVase, nordicTable, silkyVase, lucyLamp, poplarSofa, planterDuo, studio }

export const withImage = (product) => ({ ...product, image: productImages[product.imageKey] ?? studio })

// Shown straight away, before the API answers (and if it cannot be reached).
export const baseProducts = rawProducts.map(withImage)
