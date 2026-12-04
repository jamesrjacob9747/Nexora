import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'

const SIZE = 32 // ring diameter in px
const EXPLORE_SIZE = SIZE * 2 // over [data-cursor="explore"] elements
const ACCENT = '#7c5cff' // same purple as the section labels (--color-accent)
const DOT = 6 // centre dot diameter in px (normal state only)

type Mode = 'default' | 'hover' | 'explore'

/**
 * Purple circle outline that trails the mouse pointer.
 * The native cursor stays visible; the ring follows with a light spring and
 * grows over links/buttons. Over elements marked data-cursor="explore" it
 * doubles in size, fills solid purple and reads EXPLORE. In the normal
 * (empty outline) state a small purple dot sits at the exact pointer
 * position, while the ring trails slightly behind it.
 * Disabled on touch devices.
 */
export default function CursorRing() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [mode, setMode] = useState<Mode>('default')
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 })
  const springY = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const move = (e: MouseEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const t = e.target as HTMLElement | null
      if (t?.closest('[data-cursor="explore"]')) setMode('explore')
      else if (t?.closest('a, button, [role="button"], input, label, select, textarea')) setMode('hover')
      else setMode('default')
    }
    const leave = () => setVisible(false)
    const down = () => setPressed(true)
    const up = () => setPressed(false)
    window.addEventListener('mousemove', move)
    document.documentElement.addEventListener('mouseleave', leave)
    window.addEventListener('mousedown', down)
    window.addEventListener('mouseup', up)
    return () => {
      window.removeEventListener('mousemove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const explore = mode === 'explore'
  const size = explore ? EXPLORE_SIZE : SIZE

  return (
    <>
    {/* Dot: follows the pointer exactly (no spring) */}
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[101] rounded-full bg-accent"
      style={{ x, y, width: DOT, height: DOT, marginLeft: -DOT / 2, marginTop: -DOT / 2 }}
      initial={false}
      animate={{ opacity: visible && mode === 'default' ? 1 : 0, scale: visible && mode === 'default' ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    />
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] grid place-items-center rounded-full border-[1.5px] border-accent"
      style={{ x: springX, y: springY }}
      initial={false}
      animate={{
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        opacity: visible ? 1 : 0,
        scale: pressed ? 0.85 : mode === 'hover' ? 1.5 : 1,
        backgroundColor: explore ? ACCENT : mode === 'hover' ? 'rgba(124, 92, 255, 0.08)' : 'rgba(124, 92, 255, 0)',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      <AnimatePresence>
        {explore && (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, delay: 0.05 }}
            className="text-[9px] font-semibold tracking-[0.18em] text-white"
          >
            EXPLORE
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
    </>
  )
}
