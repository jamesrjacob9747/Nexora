import { motion } from 'framer-motion'
import SectionLabel from './SectionLabel'
import DepartmentGrid from './DepartmentGrid'

const ease = [0.22, 1, 0.36, 1] as const

const headline: { text: string; style: 'bold' | 'italic' }[] = [
  { text: 'Six aisles.', style: 'bold' },
  { text: 'Nothing', style: 'italic' },
  { text: 'filler.', style: 'bold' },
]

/**
 * "The Departments" intro: label, a bold/italic headline on the left, and a
 * short note on the right, then the six-tile image grid. The headline words
 * rise in when scrolled into view.
 */
export default function Departments() {
  return (
    <section aria-labelledby="departments" className="bg-white px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionLabel id="departments">The Departments</SectionLabel>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <motion.p
            className="text-4xl leading-[1.02] tracking-tight text-black sm:text-5xl lg:text-6xl"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          >
            {headline.flatMap((part, pi) =>
              part.text.split(' ').map((word, wi) => (
                <span key={`${pi}-${wi}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                  <motion.span
                    className={`inline-block pr-[0.22em] ${
                      part.style === 'bold' ? 'font-extrabold' : 'font-serif font-normal italic tracking-normal'
                    }`}
                    variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.7, ease } } }}
                  >
                    {word}
                  </motion.span>
                </span>
              )),
            )}
          </motion.p>

          <motion.p
            className="max-w-sm text-base text-zinc-500 lg:pb-3"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 0.6, delay: 0.3, ease }}
          >
            Pick a department to see every device we stock in it, with live prices and stock.
          </motion.p>
        </div>

        <DepartmentGrid />
      </div>
    </section>
  )
}
