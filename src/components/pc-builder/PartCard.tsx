import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { formatPrice } from '../../data/products'
import type { PcPart } from '../../data/pcBuilder'

/**
 * One part option: purple brand, name, spec chips, price and stock.
 * Selected = dark outline + check; incompatible = dimmed with the reason.
 */
export default function PartCard({
  part,
  selected,
  blockedReason,
  onClick,
}: {
  part: PcPart
  selected: boolean
  blockedReason: string | null
  onClick: () => void
}) {
  const blocked = blockedReason !== null
  const low = part.stock <= 15
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={blocked}
      aria-pressed={selected}
      whileHover={blocked ? undefined : { y: -2 }}
      whileTap={blocked ? undefined : { scale: 0.98 }}
      className={`relative flex h-full w-full flex-col rounded-xl border bg-white p-4 text-left transition-[border-color,box-shadow] ${
        selected
          ? 'border-zinc-900 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.45)]'
          : blocked
            ? 'cursor-not-allowed border-zinc-200 opacity-50'
            : 'border-zinc-200 hover:border-zinc-300 hover:shadow-[0_10px_30px_-20px_rgba(0,0,0,0.3)]'
      }`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">{part.brand}</span>
      <span className="mt-1 text-[15px] font-semibold tracking-tight text-black">{part.name}</span>

      <span className="mt-2 flex flex-wrap gap-1.5">
        {part.specs.map((s) => (
          <span key={s} className="rounded-md border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-500">
            {s}
          </span>
        ))}
      </span>

      <span className="mt-auto flex items-end justify-between pt-4">
        <span className="text-base font-semibold tabular-nums text-black">{formatPrice(part.price)}</span>
        {blocked ? (
          <span className="text-[11px] font-medium text-red-500">{blockedReason}</span>
        ) : (
          <span className={`text-[11px] font-medium ${low ? 'text-amber-600' : 'text-emerald-600'}`}>{part.stock} left</span>
        )}
      </span>

      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-zinc-900 text-white"
        >
          <Check size={12} strokeWidth={3} />
        </motion.span>
      )}
    </motion.button>
  )
}
