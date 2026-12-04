import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { Build, PcSlot, SlotId } from '../../data/pcBuilder'

/**
 * Left column: one box per slot (Processor, Motherboard, ...). Shows the
 * chosen part or "Not chosen"; the active slot has a purple outline.
 * Scrolls sideways on small screens.
 */
export default function SlotList({
  slots,
  build,
  active,
  onSelect,
}: {
  slots: PcSlot[]
  build: Build
  active: SlotId
  onSelect: (id: SlotId) => void
}) {
  return (
    <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {slots.map((slot) => {
        const chosen = build[slot.id]
        const isActive = slot.id === active
        return (
          <li key={slot.id} className="shrink-0 lg:shrink">
            <button
              type="button"
              onClick={() => onSelect(slot.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`relative flex w-44 items-center gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors lg:w-full ${
                isActive ? 'border-accent/60' : 'border-zinc-200 bg-white hover:border-zinc-300'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="pc-slot-active"
                  className="absolute inset-0 rounded-lg bg-accent/[0.07] ring-1 ring-accent/40"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative min-w-0 flex-1">
                <span className="block text-xs font-semibold text-black">{slot.label}</span>
                <span className={`block truncate text-[11px] ${chosen ? 'text-zinc-600' : 'text-zinc-400'}`}>
                  {chosen ? chosen.name : 'Not chosen'}
                </span>
              </span>
              {chosen && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="relative grid h-4 w-4 shrink-0 place-items-center rounded-full bg-accent text-white"
                >
                  <Check size={10} strokeWidth={3} />
                </motion.span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
