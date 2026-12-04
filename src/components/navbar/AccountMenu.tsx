import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, LogOut, Package, UserRound } from 'lucide-react'
import { useAccount } from '../../store/account'

export const accountLinks = [
  { label: 'Profile', to: '/profile', icon: UserRound },
  { label: 'Orders', to: '/orders', icon: Package },
  { label: 'Wishlist', to: '/wishlist', icon: Heart },
]

/**
 * Shown in place of "Sign in" once signed in: a purple circle with the first
 * letter of the name, then the name. Clicking it opens a small box with the
 * name and email on top, then Profile, Orders, Wishlist, then Sign out.
 */
/** First letter of the name, shown in the purple avatar circle. */
const firstLetter = (name: string) => name.trim().charAt(0).toUpperCase() || 'N'

export default function AccountMenu() {
  const { user, signOut, wishlist } = useAccount()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null

  return (
    <div ref={ref} className="relative ml-1">
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        whileTap={{ scale: 0.96 }}
        className={`flex h-9 items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-sm font-medium text-text transition-colors ${
          open ? 'border-accent bg-surface-2' : 'border-border hover:border-accent/60 hover:bg-surface-2'
        }`}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-xs font-bold text-white">
          {firstLetter(user.name)}
        </span>
        <span className="max-w-[9rem] truncate">{user.name}</span>
        <ChevronDown size={15} className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-3 w-64 origin-top-right rounded-xl border border-zinc-200 bg-white p-1.5 text-black shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)]"
          >
            {/* Who is signed in */}
            <div className="mx-1 mb-1.5 border-b border-zinc-100 px-2 pb-3 pt-2">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>

            {/* Pages */}
            <ul>
              {accountLinks.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    role="menuitem"
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      pathname === to ? 'bg-accent/10 font-semibold text-accent' : 'text-zinc-700 hover:bg-zinc-100 hover:text-black'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.9} />
                    <span className="flex-1">{label}</span>
                    {to === '/wishlist' && wishlist.length > 0 && (
                      <span className="rounded-full bg-zinc-100 px-1.5 text-[11px] font-medium text-zinc-500">{wishlist.length}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Sign out */}
            <div className="border-t border-zinc-100 pt-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  navigate('/')
                  signOut()
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut size={16} strokeWidth={1.9} />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
