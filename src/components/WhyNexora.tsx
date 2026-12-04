import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import SectionLabel from './SectionLabel'
import WhyStats from './WhyStats'

const statement =
  'We carry fewer devices than a marketplace — on purpose. Every one is sourced from the brand, checked against its serial, and shipped sealed with the full warranty. Less scrolling. More certainty.'

// Each word goes light grey → medium grey → black as it scrolls into view
const LIGHT = '#d4d4d8'
const MEDIUM = '#8e8e96'
const DARK = '#0a0a0a'

export default function WhyNexora() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  // 0 when the paragraph's top reaches 85% down the screen, 1 when its bottom reaches 45%
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = statement.split(' ')

  return (
    <section aria-labelledby="why-nexora" className="bg-white px-4 py-28 sm:px-6 sm:py-36 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[220px_1fr] lg:gap-16">
        <SectionLabel id="why-nexora" className="self-start pt-3">
          Why Nexora
        </SectionLabel>

        <div className="max-w-4xl">
        <p
          ref={ref}
          className="text-3xl font-semibold leading-[1.15] tracking-tight sm:text-4xl lg:text-5xl"
          style={{ color: reduce ? DARK : undefined }}
        >
          {reduce
            ? statement
            : words.map((word, i) => (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                  {word}
                </Word>
              ))}
        </p>

        {/* Stats, same width as the paragraph */}
        <WhyStats />
        </div>
      </div>
    </section>
  )
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const [start, end] = range
  const color = useTransform(progress, [start, (start + end) / 2, end], [LIGHT, MEDIUM, DARK])
  return (
    <>
      <motion.span style={{ color }}>{children}</motion.span>{' '}
    </>
  )
}
