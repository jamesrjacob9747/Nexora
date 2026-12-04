import { motion, useScroll, useSpring } from 'framer-motion'

/**
 * Thin bar across the very top of the screen that fills from left to right
 * as you scroll down the page (and empties as you scroll back up).
 * Purple → orange gradient; sits above the navbar on every page.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 })

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#7c5cff] via-[#c084fc] to-[#f97316]"
      style={{ scaleX }}
    />
  )
}
