import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, Check } from 'lucide-react'

export type SortKey = 'newest' | 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'reviews'

export const sortOptions: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'Newest first' },
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'rating', label: 'Top rated' },
  { key: 'reviews', label: 'Most reviewed' },
]

/** Rectangular sort button (up/down arrows + current order) with a small dropdown. */
export default function SortMenu({ value, onChange }: { value: SortKey; onChange: (k: SortKey) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = sortOptions.find((o) => o.key === value) ?? sortOptions[0]

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 items-center gap-2 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-4 text-sm font-medium text-black transition-colors hover:border-zinc-300 hover:bg-zinc-50"
      >
        <ArrowUpDown size={15} strokeWidth={2} />
        <span>{current.label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-20 mt-2 w-56 origin-top-right rounded-lg border border-zinc-200 bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.25)]"
          >
            {sortOptions.map((o) => {
              const active = o.key === value
              return (
                <li key={o.key}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(o.key)
                      setOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      active ? 'bg-zinc-100 font-semibold text-black' : 'text-zinc-600 hover:bg-zinc-50 hover:text-black'
                    }`}
                  >
                    {o.label}
                    {active && <Check size={15} strokeWidth={2.25} />}
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
