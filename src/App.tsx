import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/navbar/Navbar'
import CursorRing from './components/CursorRing'
import ScrollProgress from './components/ScrollProgress'
import Footer from './components/footer/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import PcBuilder from './pages/PcBuilder'
import Offers from './pages/Offers'
import SignIn from './pages/SignIn'
import Profile from './pages/account/Profile'
import Orders from './pages/account/Orders'
import Wishlist from './pages/account/Wishlist'
import Cart from './pages/Cart'

// Temporary placeholder until each page is built
function Placeholder() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 sm:px-6 lg:px-8">
      <p className="text-sm text-muted">Page</p>
      <h1 className="mt-1 text-3xl font-semibold">{pathname}</h1>
      {/* tall filler so the scroll-blur effect on the navbar can be seen */}
      <div className="mt-10 h-[150vh] rounded-2xl border border-border bg-surface" />
    </div>
  )
}

// Start each new page at the top
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <ScrollProgress />
      <CursorRing />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/new-in" element={<Shop />} />
          <Route path="/pc-builder" element={<PcBuilder />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<Placeholder />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
