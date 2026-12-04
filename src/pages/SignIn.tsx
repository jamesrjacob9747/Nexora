import { useState } from 'react'
import { motion } from 'framer-motion'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAccount } from '../store/account'

const ease = [0.22, 1, 0.36, 1] as const

/**
 * Sign in (front end only): any valid-looking email and a password of
 * 6+ characters signs you in. Nothing is sent anywhere and the password
 * is not stored. Goes to ?next=... afterwards, or the profile page.
 */
export default function SignIn() {
  const { user, signIn } = useAccount()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/profile'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (user) return <Navigate to={next} replace />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    signIn(email, name)
    navigate(next, { replace: true })
  }

  return (
    <div className="grid min-h-screen place-items-center bg-zinc-50 px-4 pb-16 pt-28 text-black">
      <motion.form
        onSubmit={submit}
        noValidate
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-7 shadow-[0_24px_60px_-36px_rgba(0,0,0,0.35)]"
      >
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome <span className="font-serif font-normal italic tracking-normal">back</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Sign in to see your profile, orders and wishlist.</p>

        <div className="mt-6 space-y-3">
          <Field label="Name (optional)">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" className={input} />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError(null)
              }}
              autoComplete="email"
              placeholder="you@example.com"
              className={input}
            />
          </Field>
          <Field label="Password">
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(null)
                }}
                autoComplete="current-password"
                placeholder="At least 6 characters"
                className={`${input} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-zinc-400 hover:text-black"
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-xs text-red-500" role="alert">
            {error}
          </motion.p>
        )}

        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          className="mt-6 h-11 w-full rounded-full bg-black text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
        >
          Sign in
        </motion.button>
        <p className="mt-4 text-center text-[11px] text-zinc-400">Demo only: nothing is sent anywhere.</p>
      </motion.form>
    </div>
  )
}

const input =
  'h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-black outline-none transition-colors placeholder:text-zinc-400 focus:border-accent'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-600">{label}</span>
      {children}
    </label>
  )
}
