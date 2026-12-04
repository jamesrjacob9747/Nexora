import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import { Check, ShoppingCart, Zap } from 'lucide-react'
import { formatPrice } from '../../data/products'
import { partsTotal, pcSlots, powerUse, type Build } from '../../data/pcBuilder'
import CasePreview from './CasePreview'
import { useCart } from '../../store/cart'

/**
 * Right column: 3D preview + Open up, then power use, parts / price totals,
 * a status line and the "Add PC to Cart" button (enabled once every slot is
 * filled and the parts work together).
 */
export default function BuildSummary({ build, problem }: { build: Build; problem: string | null }) {
  const watts = powerUse(build)
  const total = partsTotal(build)
  const chosen = pcSlots.filter((s) => build[s.id]).length
  const complete = chosen === pcSlots.length
  const ready = complete && !problem
  const capacity = build.psu?.capacity
  const [added, setAdded] = useState(false)
  const { add } = useCart()

  useEffect(() => setAdded(false), [build])

  const status = problem
    ? problem
    : complete
      ? 'Ready to build. Assembled and stress-tested in 48 hours.'
      : chosen === 0
        ? 'Choose a part for every slot.'
        : `Choose a part for every slot. ${pcSlots.length - chosen} left.`

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4">
      <CasePreview build={build} />

      <div className="mt-5 border-t border-zinc-100 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-zinc-500">
            <Zap size={14} className="fill-amber-400 text-amber-400" />
            Power use
          </span>
          <span className="tabular-nums text-black">
            <Counter value={watts} format={(n) => `${n} W`} />
            {capacity && <span className="text-zinc-400"> / {capacity} W</span>}
          </span>
        </div>
        {capacity !== undefined && (
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-100">
            <motion.div
              className={`h-full rounded-full ${watts > capacity * 0.85 ? 'bg-red-500' : 'bg-emerald-500'}`}
              animate={{ width: `${Math.min(100, (watts / capacity) * 100)}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
            />
          </div>
        )}
      </div>

      <div className="mt-4 space-y-1 border-t border-zinc-100 pt-4">
        <div className="flex items-center justify-between text-sm text-zinc-500">
          <span>
            Parts <span className="text-zinc-400">({chosen}/{pcSlots.length})</span>
          </span>
          <span className="tabular-nums">
            <Counter value={total} format={formatPrice} />
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-black">Price</span>
          <span className="text-xl font-bold tabular-nums text-accent">
            <Counter value={total} format={formatPrice} />
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className={`mt-3 text-xs ${problem ? 'text-red-500' : ready ? 'text-emerald-600' : 'text-zinc-500'}`}
        >
          {status}
        </motion.p>
      </AnimatePresence>

      <motion.button
        type="button"
        disabled={!ready}
        onClick={() => {
          if (added) return // one click adds this build once
          // Each finished build is its own cart line, named after its parts
          const key = pcSlots.map((s) => build[s.id]?.id ?? '').join('|')
          add({ id: `custom-pc:${key}`, name: 'Custom PC build', price: total })
          setAdded(true)
        }}
        whileTap={ready ? { scale: 0.98 } : undefined}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-black text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-white"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={added ? 'added' : 'add'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-2"
          >
            {added ? <Check size={16} strokeWidth={2.5} /> : <ShoppingCart size={16} />}
            {added ? 'Added to cart' : 'Add PC to Cart'}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}

/** Number that counts to its new value. */
function Counter({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    const controls = animate(shown, value, { duration: 0.5, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return <>{format(shown)}</>
}
