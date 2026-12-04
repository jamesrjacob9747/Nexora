import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Front-end only cart (no backend), kept in localStorage so it survives a
 * reload. Adding the same product again raises its quantity.
 * `count` is the total number of items, shown on the navbar bag icon.
 */
export type CartItem = { id: string; name: string; price: number; qty: number }

type Cart = {
  items: CartItem[]
  count: number
  add: (item: Omit<CartItem, 'qty'>) => void
  setQty: (id: string, qty: number) => void // 0 removes the line
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<Cart | null>(null)
const CART_KEY = 'nexora:cart'

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items])

  const add = useCallback(
    (item: Omit<CartItem, 'qty'>) =>
      setItems((list) =>
        list.some((i) => i.id === item.id)
          ? list.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
          : [...list, { ...item, qty: 1 }],
      ),
    [],
  )
  const setQty = useCallback(
    (id: string, qty: number) =>
      setItems((list) =>
        qty <= 0 ? list.filter((i) => i.id !== id) : list.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, 10) } : i)),
      ),
    [],
  )
  const remove = useCallback((id: string) => setItems((list) => list.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])
  const count = items.reduce((n, i) => n + i.qty, 0)

  const value = useMemo(() => ({ items, count, add, setQty, remove, clear }), [items, count, add, setQty, remove, clear])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
