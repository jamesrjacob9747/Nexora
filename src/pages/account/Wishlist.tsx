import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import AccountLayout from '../../components/account/AccountLayout'
import ProductCard from '../../components/product/ProductCard'
import { getProduct, type Product } from '../../data/products'
import { useAccount } from '../../store/account'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Wishlist: every product you hearted (on the home page or in the shop),
 * shown with the same product card. Un-hearting removes it from here.
 */
export default function Wishlist() {
  const { wishlist } = useAccount()
  const items = wishlist.map(getProduct).filter((p): p is Product => !!p)

  return (
    <AccountLayout title="Wishlist">
      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center"
        >
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent/10 text-accent">
            <Heart size={20} />
          </span>
          <p className="mt-4 text-lg font-semibold">Your wishlist is empty.</p>
          <p className="mt-1 text-sm text-zinc-500">Tap the heart on any product to save it here.</p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03]"
          >
            Browse the shop
          </Link>
        </motion.div>
      ) : (
        <>
          <p className="mb-4 text-sm text-zinc-500">
            <span className="font-semibold text-black">{items.length}</span> saved {items.length === 1 ? 'device' : 'devices'}
          </p>
          <motion.ul layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {items.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: Math.min(i, 8) * 0.04, ease } }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                >
                  <ProductCard product={p} compact />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </>
      )}
    </AccountLayout>
  )
}
