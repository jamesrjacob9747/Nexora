import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Heart, Plus, Star } from 'lucide-react'
import { bestsellers, formatPrice, type Bestseller } from '../data/bestsellers'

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
            <ProductCard key={p.name} product={p} />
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

function ProductCard({ product: p }: { product: Bestseller }) {
  const { icon: Icon, color } = p.category
  const [fav, setFav] = useState(false)
  const [added, setAdded] = useState(false)
  return (
    <motion.li
      className="w-[72%] shrink-0 snap-start sm:w-[45%] lg:w-auto"
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
    >
      {/* One box holds the image and all the details */}
      <div className="group relative h-full overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.25)]">
        <Link to={p.to} className="block" aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}>
          {/* Image */}
          <div className="relative aspect-[4/5] overflow-hidden bg-zinc-100">
            <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              {p.image ? (
                <img src={p.image} alt="" className="h-full w-full object-contain p-8" draggable={false} />
              ) : (
                <div
                  className="grid h-full w-full place-items-center"
                  style={{ background: `radial-gradient(circle at 50% 45%, ${color}26, #e4e4e7 90%)` }}
                >
                  <Icon size={56} strokeWidth={1.25} style={{ color }} />
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="px-5 pb-5 pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">{p.brand}</p>
              <p className="flex items-center gap-1 text-xs text-zinc-500" aria-label={`Rated ${p.rating.toFixed(1)} from ${p.reviews} reviews`}>
                <Star size={12} className="fill-amber-400 text-amber-400" aria-hidden />
                <span className="font-semibold text-black">{p.rating.toFixed(1)}</span>
                <span>({p.reviews})</span>
              </p>
            </div>
            {/* Name, price below it; right padding leaves room for the + button */}
            <div className="mt-1 pr-12">
              <p className="text-lg font-semibold leading-snug tracking-tight text-black">{p.name}</p>
              <p className="mt-3 text-lg font-semibold tabular-nums text-black">{formatPrice(p.price)}</p>
            </div>
          </div>
        </Link>

        {/* Add to bag: black circle with a white plus, bottom right of the box */}
        <motion.button
          type="button"
          onClick={() => {
            setAdded(true)
            window.setTimeout(() => setAdded(false), 1400)
          }}
          aria-label={`Add ${p.name} to bag`}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-black text-white"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={added ? 'added' : 'plus'}
              initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid place-items-center"
            >
              {added ? <Check size={18} strokeWidth={2.5} /> : <Plus size={18} strokeWidth={2.5} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        {/* Favourite: top right of the image (outside the link so it doesn't navigate) */}
        <motion.button
          type="button"
          onClick={() => setFav((f) => !f)}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${p.name} from favourites` : `Add ${p.name} to favourites`}
          whileTap={{ scale: 0.85 }}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm transition-colors hover:bg-zinc-50"
        >
          <motion.span
            key={String(fav)}
            initial={{ scale: fav ? 0.5 : 1 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            className="grid place-items-center"
          >
            <Heart size={16} strokeWidth={2} className={fav ? 'fill-red-500 text-red-500' : 'text-zinc-700'} />
          </motion.span>
        </motion.button>
      </div>
    </motion.li>
  )
}
