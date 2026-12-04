import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import AccountLayout from '../../components/account/AccountLayout'
import { orderTotal, orders, type OrderStatus } from '../../data/orders'
import { formatPrice, productUrl } from '../../data/products'

const ease = [0.22, 1, 0.36, 1] as const

const statusStyle: Record<OrderStatus, string> = {
  Processing: 'bg-amber-50 text-amber-700',
  Shipped: 'bg-accent/10 text-accent',
  Delivered: 'bg-emerald-50 text-emerald-700',
}
const steps: OrderStatus[] = ['Processing', 'Shipped', 'Delivered']

/** Orders: one box per order with status, a progress line, items and total. */
export default function Orders() {
  return (
    <AccountLayout title="Orders">
      <motion.ul
        className="space-y-4"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        {orders.map((o) => {
          const step = steps.indexOf(o.status)
          return (
            <motion.li
              key={o.id}
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }}
              className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">Order {o.id}</p>
                  <p className="mt-0.5 text-sm text-zinc-600">
                    Placed {new Date(o.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[o.status]}`}>{o.status}</span>
              </div>

              {/* Progress */}
              <div className="mt-5 flex items-center gap-2">
                {steps.map((s, i) => (
                  <div key={s} className="flex-1">
                    <div className="h-1 overflow-hidden rounded-full bg-zinc-100">
                      <motion.div
                        className="h-full rounded-full bg-accent"
                        initial={{ width: 0 }}
                        animate={{ width: i <= step ? '100%' : '0%' }}
                        transition={{ duration: 0.6, delay: 0.2 + i * 0.15, ease }}
                      />
                    </div>
                    <p className={`mt-1.5 text-[11px] ${i <= step ? 'font-medium text-black' : 'text-zinc-400'}`}>{s}</p>
                  </div>
                ))}
              </div>

              {/* Items */}
              <ul className="mt-5 divide-y divide-zinc-100 border-t border-zinc-100">
                {o.items.map(({ product: p, qty }) => (
                  <li key={p.id} className="flex items-center gap-4 py-3">
                    <Link to={productUrl(p)} className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-zinc-100">
                      {p.image ? (
                        <img src={p.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                      ) : (
                        <p.category.icon size={22} style={{ color: p.category.color }} />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">{p.brand}</p>
                      <Link to={productUrl(p)} className="block truncate text-sm font-semibold hover:underline">
                        {p.name}
                      </Link>
                      <p className="text-xs text-zinc-500">Qty {qty}</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums">{formatPrice(p.price * qty)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
                <span className="text-sm text-zinc-500">Total</span>
                <span className="text-lg font-bold tabular-nums">{formatPrice(orderTotal(o))}</span>
              </div>
            </motion.li>
          )
        })}
      </motion.ul>
    </AccountLayout>
  )
}
