import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Check, Heart, Plus, Star } from 'lucide-react'
import { formatPrice, productUrl, type Product } from '../../data/products'
import { useAccount } from '../../store/account'
import { useCart } from '../../store/cart'

/**
 * Reusable product card, used on the home page ("What people are actually
 * buying") and on every shop category page.
 * One rounded box: edge-to-edge image with a favourite heart (top right),
 * then brand + rating, name, price, and a black "+" add-to-bag button.
 * On hover the photo cross-fades to the product's second photo (hoverImage).
 */
export default function ProductCard({
  product: p,
  compact = false,
  className = '',
}: {
  product: Product
  /** Smaller version: square image, tighter padding (used in the shop grid) */
  compact?: boolean
  className?: string
}) {
  const { icon: Icon, color } = p.category
  const { isWished, toggleWish } = useAccount()
  const fav = isWished(p.id)
  const [added, setAdded] = useState(false)
  const { add } = useCart()
  // One box holds the image and all the details
  return (
    <div className={`group relative h-full overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.25)] ${className}`}>
      <Link to={productUrl(p)} className="block" aria-label={`${p.brand} ${p.name}, ${formatPrice(p.price)}`}>
        {/* Image */}
        <div className={`relative overflow-hidden bg-zinc-100 ${compact ? 'aspect-square' : 'aspect-[4/5]'}`}>
          <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
            {p.image ? (
              <img
                src={p.image}
                alt={`${p.brand} ${p.name}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className={`h-full w-full ${
                  // Photos (JPG) fill the box; cut-outs (PNG) sit inside it with padding
                  /\.jpe?g|images\.unsplash\.com/i.test(p.image) ? 'object-cover' : `object-contain mix-blend-multiply ${compact ? 'p-5' : 'p-6'}`
                }`}
                draggable={false}
              />
            ) : null}
            {/* Second photo: fades in over the first while the card is hovered */}
            {p.hoverImage && (
              <img
                src={p.hoverImage}
                alt=""
                aria-hidden
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                draggable={false}
              />
            )}
            {!p.image && (
              <div
                className="grid h-full w-full place-items-center"
                style={{ background: `radial-gradient(circle at 50% 45%, ${color}26, #e4e4e7 90%)` }}
              >
                <Icon size={compact ? 44 : 56} strokeWidth={1.25} style={{ color }} />
              </div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className={compact ? 'px-4 pb-4 pt-3' : 'px-5 pb-5 pt-4'}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">{p.brand}</p>
            <p className="flex items-center gap-1 text-xs text-zinc-500" aria-label={`Rated ${p.rating.toFixed(1)} from ${p.reviews} reviews`}>
              <Star size={12} className="fill-amber-400 text-amber-400" aria-hidden />
              <span className="font-semibold text-black">{p.rating.toFixed(1)}</span>
              <span>({p.reviews})</span>
            </p>
          </div>
          {/* Name, price below it; right padding leaves room for the + button */}
          <div className={`mt-1 ${compact ? 'pr-10' : 'pr-12'}`}>
            <p className={`font-semibold leading-snug tracking-tight text-black ${compact ? 'text-base' : 'text-lg'}`}>{p.name}</p>
            <p className={`flex flex-wrap items-baseline gap-x-2 ${compact ? 'mt-2' : 'mt-3'}`}>
              <span className={`font-semibold tabular-nums text-black ${compact ? 'text-base' : 'text-lg'}`}>{formatPrice(p.price)}</span>
              {p.mrp && (
                <>
                  <span className="text-xs tabular-nums text-zinc-400 line-through">{formatPrice(p.mrp)}</span>
                  <span className="text-xs font-semibold text-emerald-600">{Math.round((1 - p.price / p.mrp) * 100)}% off</span>
                </>
              )}
            </p>
          </div>
        </div>
      </Link>

      {/* Add to bag: black circle with a white plus, bottom right of the box */}
      <motion.button
        type="button"
        onClick={() => {
          add({ id: p.id, name: `${p.brand} ${p.name}`, price: p.price })
          setAdded(true)
          window.setTimeout(() => setAdded(false), 1400)
        }}
        aria-label={`Add ${p.name} to bag`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        className={`absolute grid place-items-center rounded-full bg-black text-white ${
          compact ? 'bottom-3 right-3 h-9 w-9' : 'bottom-4 right-4 h-10 w-10'
        }`}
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
        onClick={() => toggleWish(p.id)}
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
  )
}
