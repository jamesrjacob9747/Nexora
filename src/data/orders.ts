import { getProduct, type Product } from './products'

/**
 * Sample order history shown on the Orders page (front end only).
 * Items are product ids from src/data/products/catalog.json.
 */
export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered'

export type Order = {
  id: string
  date: string // YYYY-MM-DD
  status: OrderStatus
  items: { product: Product; qty: number }[]
}

const raw: { id: string; date: string; status: OrderStatus; items: [string, number][] }[] = [
  { id: 'NX-20418', date: '2026-11-28', status: 'Processing', items: [['sony-wh-1000xm6', 1]] },
  {
    id: 'NX-20377',
    date: '2026-11-14',
    status: 'Shipped',
    items: [
      ['apple-iphone-16', 1],
      ['apple-magsafe-charger-15w', 1],
    ],
  },
  {
    id: 'NX-19902',
    date: '2026-09-03',
    status: 'Delivered',
    items: [
      ['samsung-galaxy-watch-7', 1],
      ['airtag-4-pack', 1],
    ],
  },
]

export const orders: Order[] = raw.map((o) => ({
  ...o,
  items: o.items.flatMap(([id, qty]) => {
    const product = getProduct(id)
    return product ? [{ product, qty }] : []
  }),
}))

export const orderTotal = (o: Order) => o.items.reduce((sum, i) => sum + i.product.price * i.qty, 0)
