import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut } from 'lucide-react'
import { useAccount } from '../../store/account'
import { accountLinks } from './AccountMenu'
import { navLinks, shopCategories } from '../../data/nav'

const ease = [0.22, 1, 0.36, 1] as const

export default function MobileMenu() {
  const [shopOpen, setShopOpen] = useState(false)
  const { user, signOut } = useAccount()
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.3, ease }}
      className="overflow-hidden border-t border-border md:hidden"
    >
      <motion.ul
        className="space-y-1 px-4 py-4"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
      >
        <motion.li variants={item}>
          <button
            type="button"
            onClick={() => setShopOpen((o) => !o)}
            aria-expanded={shopOpen}
            className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-base font-medium text-text hover:bg-surface-2"
          >
            Shop
            <motion.span animate={{ rotate: shopOpen ? 180 : 0 }}>
              <ChevronDown size={18} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {shopOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease }}
                className="overflow-hidden"
              >
                <div className="px-1 pb-2 pt-1">
                  <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Categories</p>
                  {shopCategories.map((c) => (
                    <NavLink
                      key={c.to}
                      to={c.to}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-surface-2"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border" style={{ color: c.color }}>
                        <c.icon size={17} strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-text">{c.name}</span>
                        <span className="block truncate text-xs text-muted">{c.description}</span>
                      </span>
                    </NavLink>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.li>
        {navLinks.map((l) => (
          <motion.li key={l.to} variants={item}>
            <NavLink
              to={l.to}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-3 text-base font-medium hover:bg-surface-2 ${isActive ? 'text-accent-2' : 'text-text'}`
              }
            >
              {l.label}
            </NavLink>
          </motion.li>
        ))}
{user ? (
          <motion.li variants={item} className="mt-3 border-t border-border pt-3">
            {accountLinks.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium hover:bg-surface-2 ${isActive ? 'text-accent-2' : 'text-text'}`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-border px-3 pt-3">
              <p className="text-sm font-semibold text-text">{user.name}</p>
              <p className="text-xs text-muted">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigate('/')
                signOut()
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-border py-3 text-sm font-semibold text-red-500 hover:bg-surface-2"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </motion.li>
        ) : (
          <motion.li variants={item} className="pt-3">
            <Link
              to="/sign-in"
              className="block rounded-full bg-cta py-3 text-center text-sm font-semibold text-cta-text transition-colors hover:bg-cta/90"
            >
              Sign in
            </Link>
          </motion.li>
        )}
      </motion.ul>
    </motion.div>
  )
}

const item = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { ease } },
}
