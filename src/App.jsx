import { Route, Routes } from 'react-router-dom'
import ContactProvider from './components/ContactProvider.jsx'
import StoreLayout from './components/StoreLayout.jsx'
import Toasts from './components/Toasts.jsx'
import About from './pages/About.jsx'
import Admin from './pages/Admin.jsx'
import Cart from './pages/Cart.jsx'
import Catalog from './pages/Catalog.jsx'
import Editions from './pages/Editions.jsx'
import Home from './pages/Home.jsx'
import KilnCollection from './pages/KilnCollection.jsx'
import NotFound from './pages/NotFound.jsx'
import OurStory from './pages/OurStory.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Shop from './pages/Shop.jsx'
import StudioPieces from './pages/StudioPieces.jsx'
import { StoreProvider } from './store/StoreContext.jsx'

export default function App() {
  return (
    <StoreProvider>
      <ContactProvider>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="studio" element={<StudioPieces />} />
            <Route path="editions" element={<Editions />} />
            <Route path="product/:id" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="about" element={<About />} />
            <Route path="our-story" element={<OurStory />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          {/* These two pages have their own header/sidebar */}
          <Route path="kiln-collection" element={<KilnCollection />} />
          <Route path="admin" element={<Admin />} />
        </Routes>
        <Toasts />
      </ContactProvider>
    </StoreProvider>
  )
}
