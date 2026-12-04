import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import HeroCarousel3D from './HeroCarousel3D'
import MagneticButton from './MagneticButton'
import HeroProgress from './HeroProgress'
import { heroSlides } from '../../data/hero'

const ease = [0.22, 1, 0.36, 1] as const
const INTERVAL = 5000 // ms each category stays in front (the progress line's fill time)

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
}

export default function Hero() {
  const [turn, setTurn] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = heroSlides.length
  const active = ((turn % n) + n) % n
  const slide = heroSlides[active]
  const { category } = slide

  // Shortest way round the cylinder to slide i
  const goTo = (i: number) => {
    let diff = i - active
    if (diff > n / 2) diff -= n
    if (diff < -n / 2) diff += n
    setTurn((t) => t + diff)
  }

  return (
    <section className="relative overflow-hidden pt-16">
      {/* Background: faint grid fading out + purple glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
      />
      <div aria-hidden className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-accent/20 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-4 lg:px-8 lg:py-24">
        {/* Left: copy for the category in front */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
          className="text-center lg:text-left"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs font-medium text-muted"
          >
            <Sparkles size={14} className="text-accent" />
            New arrivals every week
          </motion.span>

          {/* Headline: fixed 2-line height so the layout doesn't jump between slides */}
          <motion.h1
            variants={fadeUp}
            className="mt-6 flex min-h-[2.1em] items-end justify-center text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:justify-start xl:text-7xl"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={category.name}
                className="block"
                initial="hidden"
                animate="show"
                exit="exit"
                variants={{
                  show: { transition: { staggerChildren: 0.07 } },
                  exit: { transition: { staggerChildren: 0.03 } },
                }}
              >
                {slide.headline.flatMap((part, pi) =>
                  part.text.split(' ').map((word, wi) => (
                    <span key={`${pi}-${wi}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                      <motion.span
                        className={`inline-block pr-[0.22em] ${
                          part.style === 'bold'
                            ? 'font-extrabold'
                            : 'font-serif font-normal italic tracking-normal text-text/90'
                        }`}
                        variants={{
                          hidden: { y: '110%' },
                          show: { y: 0, transition: { duration: 0.6, ease } },
                          exit: { y: '-110%', transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } },
                        }}
                      >
                        {word}
                      </motion.span>
                    </span>
                  )),
                )}
              </motion.span>
            </AnimatePresence>
          </motion.h1>

          <motion.div variants={fadeUp} className="mx-auto mt-5 min-h-[1.75rem] max-w-md lg:mx-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={category.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.15, ease } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.2 } }}
                className="text-base text-muted sm:text-lg"
              >
                {category.description}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 lg:justify-start"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <MagneticButton
              to={category.to}
              label={`Shop ${category.name.toLowerCase()}`}
              color={category.color}
            />
            <Link to="/shop" className="group relative py-1 text-sm font-medium text-text">
              Browse all {n} categories
              {/* Faint resting line, with a solid line that draws left → right on hover */}
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-border" />
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-text transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />
            </Link>
          </motion.div>
        </motion.div>

        {/* Right: 3D rotating images, one per category */}
        <HeroCarousel3D turn={turn} onSelect={goTo} onHoverChange={setPaused} />
      </div>

      {/* Progress bar: one line per image, filled in each category's colour */}
      <div className="relative mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        {/* Giant "NEXORA" behind the bar, outline only (no fill); sits on the bottom edge so it is never cut off */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 select-none text-center text-[clamp(4.5rem,18vw,15rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.1)]"
        >
          Nexora
        </span>
        <div className="relative">
        <HeroProgress
          active={active}
          turn={turn}
          duration={INTERVAL}
          paused={paused}
          onComplete={() => setTurn((t) => t + 1)}
          onSelect={goTo}
        />
        </div>
      </div>
    </section>
  )
}
