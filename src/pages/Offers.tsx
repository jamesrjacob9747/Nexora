import { motion } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1] as const

const offers = ['Nexora Launch Special', 'Flat ₹2,000 Off']

/**
 * Offers page: centred heading + subtitle, then two centred offer boxes,
 * each with a purple "Special offer" tag at the top left.
 */
export default function Offers() {
  return (
    <div className="min-h-screen bg-zinc-50 px-4 pb-24 pt-32 text-black sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <motion.h1
          className="text-4xl font-bold tracking-tight text-black sm:text-5xl lg:text-6xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          Deals &amp; Promotions
        </motion.h1>
        <motion.p
          className="mx-auto mt-4 max-w-2xl text-base text-zinc-500 sm:text-lg"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease }}
        >
          Unlock promotional codes and store discounts on premium electronics
        </motion.p>
      </div>

      <motion.ul
        className="mx-auto mt-14 grid max-w-3xl gap-5 sm:grid-cols-2"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
      >
        {offers.map((title) => (
          <motion.li
            key={title}
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
            whileHover={{ y: -4 }}
            className="flex min-h-[180px] flex-col rounded-2xl border border-zinc-200 bg-white p-6 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.3)]"
          >
            <span className="self-start rounded-full bg-accent/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              Special offer
            </span>
            <p className="mt-auto pt-10 text-2xl font-bold tracking-tight text-black sm:text-3xl">{title}</p>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  )
}
