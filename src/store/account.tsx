import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Front-end only account state (no backend): the signed-in user and the
 * wishlist, both kept in localStorage so they survive a reload.
 * No password is stored; any email + password signs you in.
 */
export type Address = { id: string; label: string; line: string; city: string; pin: string }
export type User = { name: string; email: string; memberSince: string; phone?: string; addresses?: Address[] }
type UserPatch = Partial<Omit<User, 'memberSince'>>

type Account = {
  user: User | null
  signIn: (email: string, name?: string) => void
  signOut: () => void
  updateUser: (patch: UserPatch) => void
  wishlist: string[] // product ids, newest first
  isWished: (id: string) => boolean
  toggleWish: (id: string) => void
}

const AccountContext = createContext<Account | null>(null)

const USER_KEY = 'nexora:user'
const WISH_KEY = 'nexora:wishlist'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** "jamie.lee@mail.com" → "Jamie Lee" */
const nameFromEmail = (email: string) =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ') || 'Nexora member'

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => read<User | null>(USER_KEY, null))
  const [wishlist, setWishlist] = useState<string[]>(() => read<string[]>(WISH_KEY, []))

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
    else localStorage.removeItem(USER_KEY)
  }, [user])
  useEffect(() => localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)), [wishlist])

  const signIn = useCallback((email: string, name?: string) => {
    const clean = email.trim().toLowerCase()
    setUser({
      email: clean,
      name: name?.trim() || nameFromEmail(clean),
      memberSince: new Date().toISOString().slice(0, 10),
    })
  }, [])
  const signOut = useCallback(() => setUser(null), [])
  const updateUser = useCallback(
    (patch: UserPatch) => setUser((u) => (u ? { ...u, ...patch } : u)),
    [],
  )
  const isWished = useCallback((id: string) => wishlist.includes(id), [wishlist])
  const toggleWish = useCallback(
    (id: string) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [id, ...w])),
    [],
  )

  const value = useMemo(
    () => ({ user, signIn, signOut, updateUser, wishlist, isWished, toggleWish }),
    [user, signIn, signOut, updateUser, wishlist, isWished, toggleWish],
  )
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAccount() {
  const ctx = useContext(AccountContext)
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>')
  return ctx
}
