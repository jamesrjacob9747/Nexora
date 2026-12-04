import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Check } from 'lucide-react'
import { shopCategories } from '../../data/nav'
import { InstagramIcon, LinkedinIcon, XIcon, YoutubeIcon } from './SocialIcons'

const ease = [0.22, 1, 0.36, 1] as const

const columns = [
  { title: 'Shop', links: shopCategories.map((c) => ({ label: c.name, to: c.to })) },
  {
    title: 'Account',
    links: [
      { label: 'Profile', to: '/profile' },
      { label: 'Orders', to: '/orders' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Cart', to: '/cart' },
      { label: 'Sign in', to: '/sign-in' },
      { label: 'Create account', to: '/sign-in' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Offers', to: '/offers' },
    ],
  },
]

const socials = [
  { label: 'Instagram', href: 'https://instagram.com', icon: InstagramIcon },
  { label: 'X (Twitter)', href: 'https://x.com', icon: XIcon },
  { label: 'YouTube', href: 'https://youtube.com', icon: YoutubeIcon },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: LinkedinIcon },
]

/**
 * Site footer (every page):
 *   newsletter ("One email a week." / "Only when it's worth it.") + email box
 *   contact details + socials | Shop | Account | Company
 *   giant "Nexora" wordmark fading into black
 *   © line + Back to top
 */
export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        {/* Newsletter */}
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.6, ease }}
          >
            <h2 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">One email a week.</h2>
            <p className="mt-1 font-serif text-4xl italic leading-[1.05] text-zinc-400 sm:text-5xl">Only when it's worth it.</p>
          </motion.div>
          <motion.div
            className="lg:pt-3"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
          >
            <Newsletter />
            <p className="mt-3 text-sm text-zinc-500">
              New launches, restocks, and the occasional honest “skip this one.” Unsubscribe anytime.
            </p>
          </motion.div>
        </div>

        {/* Details + link columns */}
        <div className="mt-16 grid gap-10 border-t border-white/10 pt-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-2 text-sm text-zinc-400">
            <p className="text-white">Nexora HQ</p>
            <p>Koramangala, Bangalore 560034</p>
            <p>
              <a href="tel:+911800639672" className="transition-colors hover:text-white">
                +91 1800-NEXORA
              </a>
            </p>
            <p>
              <a href="mailto:support@nexora.com" className="transition-colors hover:text-white">
                support@nexora.com
              </a>
            </p>
            <ul className="flex gap-2 pt-4">
              {socials.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <motion.a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.92 }}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-accent hover:bg-accent hover:text-white"
                  >
                    <Icon size={17} />
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">{col.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="group inline-flex items-center gap-1 text-sm text-zinc-300 transition-colors hover:text-white">
                      <span className="relative">
                        {l.label}
                        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Giant wordmark: white fading down into black */}
      <motion.p
        aria-hidden
        className="pointer-events-none mt-10 select-none bg-gradient-to-b from-white via-white/50 to-black bg-clip-text text-center text-[23vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-transparent"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease }}
      >
        Nexora
      </motion.p>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Nexora Technologies Private Limited</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group inline-flex items-center gap-2 self-start text-zinc-400 transition-colors hover:text-white sm:self-auto"
          >
            Back to top
            <span className="grid h-7 w-7 place-items-center rounded-full border border-white/15 transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
              <ArrowUp size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}

/** Email field on black with a line under it, "u@domain.com" placeholder, round white arrow button at the end. */
function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setState('error')
    setState('done')
    setEmail('')
  }

  return (
    <form onSubmit={submit} noValidate>
      <div
        className={`flex h-14 items-center gap-3 border-b transition-colors ${
          state === 'error' ? 'border-red-500' : 'border-white/30 focus-within:border-white'
        }`}
      >
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (state !== 'idle') setState('idle')
          }}
          placeholder="u@domain.com"
          aria-label="Email address"
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent text-lg text-white outline-none placeholder:text-zinc-500"
        />
        <motion.button
          type="submit"
          aria-label="Subscribe"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state === 'done' ? 'done' : 'arrow'}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.15 }}
            >
              {state === 'done' ? <Check size={18} strokeWidth={2.5} /> : <ArrowRight size={18} strokeWidth={2.25} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
      <AnimatePresence>
        {state !== 'idle' && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-2 text-xs ${state === 'error' ? 'text-red-400' : 'text-emerald-400'}`}
            role="status"
          >
            {state === 'error' ? 'Enter a valid email address.' : 'You’re in. See you next week.'}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  )
}
