import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'

const stats = [
  { value: 24, suffix: '', label: 'Flagship devices in stock' },
  { value: 6, suffix: '', label: 'Curated categories' },
  { value: 24, suffix: 'h', label: 'Dispatch window' },
  { value: 7, suffix: '-day', label: 'Replacement guarantee' },
]

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Four stats side by side under a thin top rule, split by thin vertical rules
 * that start at that top rule. On scroll into view the rules draw in, the
 * stats fade up and the numbers count up from 0.
 */
export default function WhyStats() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })

  return (
    <div ref={ref} className="relative mt-16 sm:mt-20">
      {/* Top rule */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px origin-left bg-zinc-200"
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 0.9, ease }}
      />
      <div className="grid grid-cols-2 md:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`relative pb-2 pt-8 ${i % 2 === 1 ? 'pl-5' : ''} ${i >= 2 ? 'mt-8 md:mt-0' : ''} ${i > 0 ? 'md:pl-7' : ''}`}
          >
            {/* Vertical rule joined to the top rule (between columns only) */}
            {i > 0 && (
              <motion.span
                aria-hidden
                className={`absolute left-0 top-0 h-full w-px origin-top bg-zinc-200 ${i === 2 ? 'hidden md:block' : ''}`}
                initial={{ scaleY: 0 }}
                animate={inView ? { scaleY: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.5 + i * 0.1, ease }}
              />
            )}
            {/* On 2 columns, the second row gets its own top rule */}
            {i >= 2 && <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-zinc-200 md:hidden" />}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 + i * 0.1, ease }}
            >
              <p className="text-4xl font-semibold tracking-tight text-black sm:text-5xl">
                <CountUp to={s.value} start={inView} />
                {s.suffix}
              </p>
              <p className="mt-2 text-sm text-zinc-500">{s.label}</p>
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CountUp({ to, start }: { to: number; start: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!start || reduce) return
    const controls = animate(0, to, {
      duration: 1.4,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [start, to, reduce])
  // Real value in the markup, so it is right for screen readers and without JS
  return <span ref={ref}>{to}</span>
}
