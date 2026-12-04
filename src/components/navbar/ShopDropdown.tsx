import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { shopCategories } from '../../data/nav'

const ease = [0.22, 1, 0.36, 1] as const
const pad = (n: number) => String(n).padStart(2, '0')

type Props = { onNavigate: () => void; onMouseEnter: () => void; onMouseLeave: () => void }

/**
 * Shop mega-menu: category list on the left, a preview image on the right
 * that follows whichever category is hovered.
 */
export default function ShopDropdown({ onNavigate, onMouseEnter, onMouseLeave }: Props) {
  const [active, setActive] = useState(0)
  const current = shopCategories[active]
  const total = shopCategories.length

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.15 } }}
      transition={{ duration: 0.28, ease }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ transformOrigin: 'top left' }}
      className="absolute left-0 top-full pt-3"
    >
      <div className="grid w-[min(660px,calc(100vw-2rem))] grid-cols-[1fr_230px] overflow-hidden rounded-2xl border border-border bg-white shadow-2xl shadow-black/60">
        {/* Left: categories */}
        <div className="p-3">
          <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Categories</p>
          <motion.ul
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.05 } } }}
          >
            {shopCategories.map((cat, i) => {
              const Icon = cat.icon
              const isActive = i === active
              return (
                <motion.li
                  key={cat.to}
                  variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { ease } } }}
                >
                  <Link
                    to={cat.to}
                    onClick={onNavigate}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="relative flex items-center gap-3 rounded-xl px-2.5 py-2"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="shop-active-row"
                        className="absolute inset-0 rounded-xl bg-surface-2"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span
                      className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors duration-200"
                      style={{
                        color: cat.color,
                        borderColor: isActive ? cat.color : 'var(--color-border)',
                        backgroundColor: isActive ? `${cat.color}14` : 'transparent',
                      }}
                    >
                      <Icon size={18} strokeWidth={1.6} />
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-text">{cat.name}</span>
                      <span className="block truncate text-xs text-muted">{cat.description}</span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      aria-hidden
                      className={`relative shrink-0 text-text transition-all duration-200 ${
                        isActive ? 'translate-x-0 translate-y-0 opacity-100' : '-translate-x-1 translate-y-1 opacity-0'
                      }`}
                    />
                  </Link>
                </motion.li>
              )
            })}
          </motion.ul>
        </div>

        {/* Right: preview of the hovered category */}
        <div className="relative min-h-[320px] overflow-hidden rounded-r-2xl bg-[#0e1016]">
          <AnimatePresence initial={false}>
            <motion.div
              key={current.to}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease }}
              className="absolute inset-0"
            >
              {current.image ? (
                <img src={current.image} alt="" className="h-full w-full object-cover" draggable={false} />
              ) : (
                <div className="grid h-full w-full place-items-center"
                  style={{ background: `radial-gradient(circle at 50% 35%, ${current.color}40, #0e1016 70%)` }}
                >
                  <current.icon className="h-20 w-20 -translate-y-8" style={{ color: current.color }} strokeWidth={1} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Caption over the image */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-16 text-white">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.to}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease }}
              >
                <p className="font-mono text-xs tracking-widest text-white/70">
                  {pad(active + 1)} / {pad(total)}
                </p>
                <p className="mt-1 text-xl font-semibold tracking-tight">{current.name}</p>
                <Link
                  to={current.to}
                  onClick={onNavigate}
                  className="group mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white/85 transition-colors hover:text-white"
                >
                  Browse collection
                  <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
