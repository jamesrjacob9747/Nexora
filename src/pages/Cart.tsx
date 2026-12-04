import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Cpu, Minus, PackageCheck, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react'
import SectionLabel from '../components/SectionLabel'
import { formatPrice, getProduct, productUrl } from '../data/products'
import { useAccount } from '../store/account'
import { useCart, type CartItem } from '../store/cart'

const ease = [0.22, 1, 0.36, 1] as const

const FREE_DELIVERY_FROM = 5000
const DELIVERY_FEE = 99

/** Promo codes from the Offers page. */
const promos: Record<string, { label: string; discount: (subtotal: number) => number; min?: number }> = {
  LAUNCH: { label: 'Nexora Launch Special: 5% off (up to ₹5,000)', discount: (s) => Math.min(Math.round(s * 0.05), 5000) },
  FLAT2000: { label: 'Flat ₹2,000 off orders over ₹20,000', discount: () => 2000, min: 20000 },
}

/**
 * Cart: a list of what's in the bag (photo, name, price, quantity stepper,
 * remove), and an order summary on the right with a promo code box,
 * delivery, total and Checkout. Checkout is a mock: it asks you to sign in
 * first, then shows an order confirmation and empties the bag.
 */
export default function Cart() {
  const { items, count, setQty, remove, clear } = useCart()
  const { user } = useAccount()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [promo, setPromo] = useState<string | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [placed, setPlaced] = useState<{ number: string; total: number; count: number } | null>(null)

  // MRP of the products still in the bag (for "You save")
  const mrpTotal = items.reduce((sum, i) => sum + (getProduct(i.id)?.mrp ?? i.price) * i.qty, 0)
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const savings = mrpTotal - subtotal
  const offer = promo ? promos[promo] : null
  const promoOff = offer && subtotal >= (offer.min ?? 0) ? offer.discount(subtotal) : 0
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE
  const total = Math.max(subtotal - promoOff + delivery, 0)

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault()
    const key = code.trim().toUpperCase()
    const p = promos[key]
    if (!p) return setPromoError('That code isn’t valid.')
    if (p.min && subtotal < p.min) return setPromoError(`Add ${formatPrice(p.min - subtotal)} more to use this code.`)
    setPromo(key)
    setPromoError(null)
    setCode('')
  }

  const checkout = () => {
    if (!user) return navigate(`/sign-in?next=${encodeURIComponent('/cart')}`)
    setPlaced({ number: `NX-${Date.now().toString().slice(-6)}`, total, count })
    clear()
    setPromo(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 pb-24 pt-28 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionLabel>Your bag</SectionLabel>
        <motion.h1
          className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          Cart
          {count > 0 && <span className="ml-3 align-middle text-lg font-medium text-zinc-400">{count} {count === 1 ? 'item' : 'items'}</span>}
        </motion.h1>

        {placed ? (
          <OrderPlaced {...placed} />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            {/* Items */}
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {items.map((item, i) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
                    transition={{ duration: 0.4, delay: Math.min(i, 6) * 0.04, ease }}
                  >
                    <CartLine item={item} onQty={(q) => setQty(item.id, q)} onRemove={() => remove(item.id)} />
                  </motion.li>
                ))}
              </AnimatePresence>
              <li className="flex justify-between pt-2 text-sm">
                <Link to="/shop" className="font-medium text-zinc-500 underline-offset-4 hover:text-black hover:underline">
                  ← Continue shopping
                </Link>
                <button type="button" onClick={clear} className="font-medium text-zinc-500 hover:text-red-600">
                  Empty cart
                </button>
              </li>
            </ul>

            {/* Summary */}
            <aside className="rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold">Order summary</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <Row label={`Price (${count} ${count === 1 ? 'item' : 'items'})`} value={formatPrice(mrpTotal)} />
                {savings > 0 && <Row label="Discount" value={`− ${formatPrice(savings)}`} tone="good" />}
                {promoOff > 0 && <Row label={`Promo ${promo}`} value={`− ${formatPrice(promoOff)}`} tone="good" />}
                <Row label="Delivery" value={delivery ? formatPrice(delivery) : 'Free'} tone={delivery ? undefined : 'good'} />
              </dl>

              {/* Promo code */}
              <div className="mt-5 border-t border-zinc-100 pt-5">
                {promo ? (
                  <div className="flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-2.5 text-sm text-accent">
                    <Tag size={15} />
                    <span className="flex-1 font-medium">{promos[promo].label}</span>
                    <button type="button" aria-label="Remove promo code" onClick={() => setPromo(null)} className="rounded p-0.5 hover:bg-accent/15">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={applyPromo} className="flex gap-2">
                    <input
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value)
                        setPromoError(null)
                      }}
                      placeholder="Promo code"
                      aria-label="Promo code"
                      className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-200 px-3 text-sm uppercase outline-none transition-colors placeholder:normal-case placeholder:text-zinc-400 focus:border-accent"
                    />
                    <button type="submit" className="h-10 rounded-lg border border-zinc-300 px-4 text-sm font-semibold transition-colors hover:border-accent hover:text-accent">
                      Apply
                    </button>
                  </form>
                )}
                {promoError && <p className="mt-2 text-xs text-red-500">{promoError}</p>}
                {!promo && !promoError && <p className="mt-2 text-xs text-zinc-400">Try LAUNCH or FLAT2000</p>}
              </div>

              <div className="mt-5 flex items-baseline justify-between border-t border-zinc-100 pt-5">
                <span className="font-semibold">Total</span>
                <motion.span key={total} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-bold tabular-nums">
                  {formatPrice(total)}
                </motion.span>
              </div>
              {savings + promoOff > 0 && (
                <p className="mt-1 text-right text-xs font-medium text-emerald-600">You save {formatPrice(savings + promoOff)}</p>
              )}

              <motion.button
                type="button"
                onClick={checkout}
                whileTap={{ scale: 0.98 }}
                className="group mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent"
              >
                {user ? 'Checkout' : 'Sign in to checkout'}
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </motion.button>

              <ul className="mt-5 space-y-2 text-xs text-zinc-500">
                <li className="flex items-center gap-2">
                  <Truck size={14} /> Free express delivery over {formatPrice(FREE_DELIVERY_FROM)}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck size={14} /> Sealed, with the full manufacturer warranty
                </li>
              </ul>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

/** One product in the bag. */
function CartLine({ item, onQty, onRemove }: { item: CartItem; onQty: (qty: number) => void; onRemove: () => void }) {
  const product = getProduct(item.id)
  const image = product?.image
  const photo = image && /\.jpe?g/i.test(image)

  const body = (
    <>
      <span className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100 sm:h-28 sm:w-28">
        {image ? (
          <img
            src={image}
            alt=""
            className={`h-full w-full ${photo ? 'object-cover' : 'object-contain p-3 mix-blend-multiply'}`}
            draggable={false}
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-accent">
            <Cpu size={34} strokeWidth={1.4} />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[11px] uppercase tracking-widest text-zinc-400">{product?.brand ?? 'Nexora'}</span>
        <span className="mt-0.5 block truncate font-semibold">{product ? product.name : item.name}</span>
        <span className="mt-1 flex items-baseline gap-2 text-sm">
          <span className="font-medium">{formatPrice(item.price)}</span>
          {product?.mrp && <span className="text-xs text-zinc-400 line-through">{formatPrice(product.mrp)}</span>}
        </span>
      </span>
    </>
  )

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center">
      {product ? (
        <Link to={productUrl(product)} className="flex min-w-0 flex-1 items-center gap-4">
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-4">{body}</div>
      )}

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        {/* Quantity stepper */}
        <div className="flex h-10 items-center rounded-full border border-zinc-200">
          <StepButton label={item.qty === 1 ? 'Remove' : 'Decrease quantity'} onClick={() => onQty(item.qty - 1)}>
            {item.qty === 1 ? <Trash2 size={14} /> : <Minus size={14} />}
          </StepButton>
          <motion.span key={item.qty} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            {item.qty}
          </motion.span>
          <StepButton label="Increase quantity" onClick={() => onQty(item.qty + 1)} disabled={item.qty >= 10}>
            <Plus size={14} />
          </StepButton>
        </div>

        <span className="w-28 text-right font-semibold tabular-nums">{formatPrice(item.price * item.qty)}</span>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name}`}
          className="rounded-full p-2 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

function StepButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid h-10 w-10 place-items-center rounded-full text-zinc-600 transition-colors hover:text-accent disabled:cursor-not-allowed disabled:text-zinc-300"
    >
      {children}
    </button>
  )
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'good' }) {
  return (
    <div className="flex justify-between">
      <dt className="text-zinc-500">{label}</dt>
      <dd className={`font-medium tabular-nums ${tone === 'good' ? 'text-emerald-600' : ''}`}>{value}</dd>
    </div>
  )
}

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center"
    >
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
        <ShoppingBag size={20} />
      </span>
      <p className="mt-4 text-lg font-semibold">Your cart is empty.</p>
      <p className="mt-1 text-sm text-zinc-500">Tap the + on any product to add it here.</p>
      <Link
        to="/shop"
        className="mt-6 inline-block rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent"
      >
        Browse the shop
      </Link>
    </motion.div>
  )
}

function OrderPlaced({ number, total, count }: { number: string; total: number; count: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease }}
      className="mt-8 rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center"
    >
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.15 }}
        className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white"
      >
        <Check size={26} strokeWidth={3} />
      </motion.span>
      <p className="mt-5 text-2xl font-bold">Order placed</p>
      <p className="mt-2 text-sm text-zinc-500">
        Order {number} · {count} {count === 1 ? 'item' : 'items'} · {formatPrice(total)}
      </p>
      <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-zinc-500">
        <PackageCheck size={15} /> Ships within 24 hours
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link to="/orders" className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent">
          View orders
        </Link>
        <Link to="/shop" className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-black">
          Keep shopping
        </Link>
      </div>
    </motion.div>
  )
}
