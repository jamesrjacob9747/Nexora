import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import SectionLabel from '../components/SectionLabel'
import SlotList from '../components/pc-builder/SlotList'
import PartCard from '../components/pc-builder/PartCard'
import BuildSummary from '../components/pc-builder/BuildSummary'
import { incompatibility, pcSlots, powerUse, type Build, type PcPart, type SlotId } from '../data/pcBuilder'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * PC Builder: "CUSTOM PC / Build your PC".
 * Left: the eight slots. Middle: parts for the active slot. Right: 3D
 * preview, power use, price and Add PC to Cart.
 * Picking a part fills the slot and moves on to the next empty slot.
 */
export default function PcBuilder() {
  const [active, setActive] = useState<SlotId>('processor')
  const [build, setBuild] = useState<Build>({})

  const slot = pcSlots.find((s) => s.id === active)!

  const choose = (part: PcPart) => {
    const current = build[active]
    // Clicking the chosen part again removes it
    if (current?.id === part.id) {
      setBuild(({ [active]: _removed, ...rest }) => rest)
      return
    }
    const next: Build = { ...build, [active]: part }
    // A new processor can invalidate the motherboard (and the other way round)
    if (active === 'processor' && next.motherboard && incompatibility('motherboard', next.motherboard, next)) delete next.motherboard
    setBuild(next)

    // Move on to the next empty slot
    const order = pcSlots.map((s) => s.id)
    const from = order.indexOf(active)
    const nextEmpty = [...order.slice(from + 1), ...order.slice(0, from)].find((id) => !next[id])
    if (nextEmpty) window.setTimeout(() => setActive(nextEmpty), 350)
  }

  const problem = useMemo(() => {
    const cap = build.psu?.capacity
    if (cap && powerUse(build) > cap * 0.85) return 'Power supply is too small for this build. Pick a bigger one.'
    return null
  }, [build])

  return (
    <div className="min-h-screen bg-zinc-50 px-4 pb-24 pt-28 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionLabel>Custom PC</SectionLabel>
        <motion.h1
          className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          Build your PC
        </motion.h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[190px_1fr_320px] xl:grid-cols-[200px_1fr_340px]">
          {/* Slots */}
          <SlotList slots={pcSlots} build={build} active={active} onSelect={setActive} />

          {/* Parts for the active slot */}
          <div>
            <AnimatePresence mode="wait">
              <motion.ul
                key={active}
                className="grid gap-3 sm:grid-cols-2"
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                aria-label={`${slot.label} options`}
              >
                {slot.parts.map((part) => (
                  <motion.li
                    key={part.id}
                    variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } } }}
                  >
                    <PartCard
                      part={part}
                      selected={build[active]?.id === part.id}
                      blockedReason={incompatibility(active, part, build)}
                      onClick={() => choose(part)}
                    />
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>

          {/* Preview + totals */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <BuildSummary build={build} problem={problem} />
          </aside>
        </div>
      </div>
    </div>
  )
}
