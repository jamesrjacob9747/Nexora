import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { navLinks } from '../../data/nav'
import ShopDropdown from './ShopDropdown'
import MobileMenu from './MobileMenu'
import SearchBar from './SearchBar'
import IconButton from './IconButton'
import AccountMenu from './AccountMenu'
import { useAccount } from '../../store/account'
import { useCart } from '../../store/cart'

const ease = [0.22, 1, 0.36, 1] as const

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [shopOpen, setShopOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const hoverOpenedAt = useRef(0)
  const location = useLocation()
  const { user, wishlist } = useAccount()
  const { count: cartCount } = useCart()
  // Pages with a light background get the white navbar
  const lightPage = ['/new-in', '/cart', '/pc-builder', '/offers', '/sign-in', '/profile', '/orders', '/wishlist'].some((p) => location.pathname.startsWith(p))

  // White background once the page scrolls (on every page)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setShopOpen(false)
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  // Escape closes the dropdown
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setShopOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openShop = () => {
    window.clearTimeout(closeTimer.current)
    setShopOpen((o) => {
      if (!o) hoverOpenedAt.current = Date.now()
      return true
    })
  }
  // A click right after hover-open shouldn't immediately close it again
  const toggleShop = () => {
    if (Date.now() - hoverOpenedAt.current < 400) return setShopOpen(true)
    setShopOpen((o) => !o)
  }
  // Small delay so moving the cursor into the panel doesn't close it
  const closeShop = () => {
    closeTimer.current = window.setTimeout(() => setShopOpen(false), 120)
  }

  const linkBase =
    'relative z-10 flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200'

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter,color] duration-300 ${
        shopOpen || lightPage || scrolled
          ? 'nav-light border-b border-border bg-bg/90 backdrop-blur-xl'
          : mobileOpen || searchOpen
            ? 'border-b border-border bg-bg/70 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Left group: brand + links sit close together */}
        <div className="flex items-center gap-6 lg:flex-1 lg:gap-8">
        <Link to="/" className="group flex items-center gap-2" aria-label="Nexora home">
          <motion.span
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-cta text-lg font-bold leading-none text-cta-text transition-[background-color,color,box-shadow] duration-300 group-hover:shadow-[0_0_20px_-4px] group-hover:shadow-accent"
          >
            N
            {/* Purple layer with a white N, revealed from the bottom up on hover.
                Clipping (not scaling) keeps the N's colour split exactly at the fill line. */}
            <span
              aria-hidden
              className="absolute inset-0 grid place-items-center bg-accent text-white [clip-path:inset(100%_0_0_0)] transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[clip-path:inset(0_0_0_0)]"
            >
              N
            </span>
          </motion.span>
          <span className="text-lg font-semibold tracking-tight">Nexora</span>
        </Link>

        <div className="relative hidden md:block">
        <ul className="flex items-center gap-0.5" onMouseLeave={() => setHovered(null)}>
          <li
            className="relative"
            onMouseEnter={() => {
              openShop()
              setHovered('shop')
            }}
            onMouseLeave={closeShop}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={shopOpen}
              onClick={toggleShop}
              onFocus={() => setHovered('shop')}
              className={`${linkBase} ${shopOpen || location.pathname.startsWith('/shop') ? 'text-text' : 'text-muted hover:text-text'}`}
            >
              Shop
              <motion.span animate={{ rotate: shopOpen ? 180 : 0 }} transition={{ duration: 0.25, ease }}>
                <ChevronDown size={16} />
              </motion.span>
            </button>
            {hovered === 'shop' && <HoverPill />}
          </li>

          {navLinks.map((l) => (
            <li key={l.to} className="relative" onMouseEnter={() => setHovered(l.to)}>
              <NavLink
                to={l.to}
                onFocus={() => setHovered(l.to)}
                className={({ isActive }) => `${linkBase} ${isActive ? 'text-text' : 'text-muted hover:text-text'}`}
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-x-4 -bottom-[1px] h-px bg-gradient-to-r from-accent to-accent-2"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
              {hovered === l.to && <HoverPill />}
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {shopOpen && (
            <ShopDropdown onNavigate={() => setShopOpen(false)} onMouseEnter={openShop} onMouseLeave={closeShop} />
          )}
        </AnimatePresence>
        </div>
        </div>

        {/* Right group: search, wishlist, bag, sign in */}
        <div className="flex items-center gap-1 sm:gap-2 lg:flex-1">
          <SearchBar className="mr-2 hidden flex-1 lg:flex" />
          <IconButton label="Search" className="lg:hidden" onClick={() => setSearchOpen((o) => !o)}>
            <Search size={19} />
          </IconButton>
          <IconButton label="Wishlist" to="/wishlist" className="relative">
            <Heart size={19} />
            <AnimatePresence>
              {wishlist.length > 0 && (
                <motion.span
                  key={wishlist.length}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white"
                >
                  {wishlist.length}
                </motion.span>
              )}
            </AnimatePresence>
          </IconButton>
          <IconButton label={cartCount ? `Bag, ${cartCount} items` : 'Bag'} to="/cart" className="relative">
            <ShoppingBag size={19} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [1.35, 1], opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white"
                >
                  {cartCount > 99 ? '99+' : cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </IconButton>
{user ? (
            <div className="hidden md:block">
              <AccountMenu />
            </div>
          ) : (
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }} className="ml-1 hidden md:block">
              <Link
                to="/sign-in"
                className="block rounded-full bg-cta px-5 py-2 text-sm font-semibold text-cta-text transition-[background-color,color,box-shadow] duration-300 hover:bg-cta/90 hover:shadow-[0_0_24px_-4px] hover:shadow-cta/45"
              >
                Sign in
              </Link>
            </motion.div>
          )}

        {/* Mobile toggle */}
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-text md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mobileOpen ? 'x' : 'menu'}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.span>
          </AnimatePresence>
        </button>
        </div>
      </nav>

      {/* Search row for screens without room for the inline bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease }}
            className="overflow-hidden border-t border-border lg:hidden"
          >
            <div className="px-4 py-3 sm:px-6">
              <SearchBar autoFocus className="flex w-full" full />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{mobileOpen && <MobileMenu />}</AnimatePresence>
    </motion.header>
  )
}

/** Background pill that glides between hovered links */
function HoverPill() {
  return (
    <motion.span
      layoutId="nav-hover"
      className="absolute inset-0 rounded-full bg-surface-2"
      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
    />
  )
}
