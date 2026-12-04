import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { bestsellers } from '../data/bestsellers'
import type { Product } from '../data/products'
import ProductCard from './product/ProductCard'

const ease = [0.22, 1, 0.36, 1] as const

const headline: { text: string; style: 'bold' | 'italic' }[] = [
  { text: 'What people are', style: 'bold' },
  { text: 'actually', style: 'italic' },
  { text: 'buying.', style: 'bold' },
]

/**
 * "What people are actually buying": bold/italic headline, then a horizontal
 * row of product cards (4 across on desktop, swipeable row on small screens).
 */
export default function Bestsellers() {
  return (
    <section aria-label="What people are actually buying" className="bg-white px-4 pb-24 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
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

        <motion.ul
          className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
        >
          {bestsellers.map((p) => (
            <BestsellerItem key={p.id} product={p} />
          ))}
        </motion.ul>

        {/* View all button, centred */}
        <motion.div
          className="mt-12 flex justify-center"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.6, ease }}
        >
          <Link
            to="/editors-list"
            className="group inline-flex items-center gap-3 rounded-full bg-black py-2 pl-6 pr-2 text-sm font-semibold text-white transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            View all other editors' list
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">
              <ArrowRight size={16} strokeWidth={2.25} className="transition-transform duration-300 group-hover:-rotate-45" />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

function BestsellerItem({ product }: { product: Product }) {
  return (
    <motion.li
      className="w-[72%] shrink-0 snap-start sm:w-[45%] lg:w-auto"
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
    >
      <ProductCard product={product} />
    </motion.li>
  )
}
