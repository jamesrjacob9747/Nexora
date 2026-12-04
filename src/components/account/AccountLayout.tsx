import { useRef } from 'react'
import { motion } from 'framer-motion'
import { Navigate, NavLink, useLocation } from 'react-router-dom'
import SectionLabel from '../SectionLabel'
import { accountLinks } from '../navbar/AccountMenu'
import { useAccount } from '../../store/account'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Shared frame for Profile, Orders and Wishlist: "MY ACCOUNT" label, page
 * title, a tab row to switch between the three pages, then the page itself.
 * Signed-out visitors are sent to /sign-in and brought back afterwards.
 */
export default function AccountLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const { user } = useAccount()
  const { pathname } = useLocation()
  // Signed out while on this page → go home; arrived signed out → go to Sign in
  const wasSignedIn = useRef(!!user)
  if (!user)
    return <Navigate to={wasSignedIn.current ? '/' : `/sign-in?next=${encodeURIComponent(pathname)}`} replace />

  return (
    <div className="min-h-screen bg-zinc-50 px-4 pb-24 pt-28 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionLabel>My account</SectionLabel>
        <motion.h1
          key={title}
          className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          {title}
        </motion.h1>

        <nav className="mt-6 flex gap-1 border-b border-zinc-200" aria-label="Account pages">
          {accountLinks.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-3 pb-3 pt-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-black' : 'text-zinc-500 hover:text-black'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={15} />
                  {label}
                  {isActive && (
                    <motion.span layoutId="account-tab" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-accent" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <motion.div
          key={pathname}
          className="mt-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}
