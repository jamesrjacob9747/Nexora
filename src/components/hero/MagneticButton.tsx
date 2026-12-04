import { useRef } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

type Props = { to: string; label: string; color: string }

const spring = { stiffness: 220, damping: 15, mass: 0.4 }

/**
 * Pill button that leans toward the cursor while hovered (magnetic), with the
 * label following a little less than the pill. The arrow sits in a circle in
 * the category colour and rotates into a ↗ redirect arrow on hover.
 */
export default function MagneticButton({ to, label, color }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useSpring(useMotionValue(0), spring)
  const y = useSpring(useMotionValue(0), spring)
  const innerX = useSpring(useMotionValue(0), spring)
  const innerY = useSpring(useMotionValue(0), spring)

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    x.set(dx * 0.22)
    y.set(dy * 0.35)
    innerX.set(dx * 0.12)
    innerY.set(dy * 0.15)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
    innerX.set(0)
    innerY.set(0)
  }

  return (
    <motion.div style={{ x, y }} className="inline-block">
      <Link
        ref={ref}
        to={to}
        onMouseMove={onMove}
        onMouseLeave={reset}
        className="group relative inline-flex items-center gap-3 rounded-full bg-cta py-2 pl-6 pr-2 text-sm font-semibold text-cta-text transition-shadow duration-300 hover:shadow-[0_10px_40px_-10px_var(--btn-color)]"
        style={{ '--btn-color': color } as React.CSSProperties}
      >
        <motion.span style={{ x: innerX, y: innerY }} className="relative block overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={label}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="block whitespace-nowrap"
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </motion.span>

        <motion.span
          style={{ x: innerX, y: innerY }}
          initial={false}
          animate={{ backgroundColor: color }}
          transition={{ duration: 0.5 }}
          className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full text-white transition-transform duration-300 group-hover:scale-110"
        >
          {/* On hover the → rotates 45° up into a ↗ redirect arrow */}
          <ArrowRight
            size={17}
            strokeWidth={2.25}
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45"
          />
        </motion.span>
      </Link>
    </motion.div>
  )
}
