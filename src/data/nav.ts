import type { LucideIcon } from 'lucide-react'
import { Cable, Headphones, Laptop, Smartphone, Tablet, Watch } from 'lucide-react'

/**
 * Shop dropdown categories.
 * To add the preview images: put them in public/shop/ and set `image`,
 * e.g. image: '/shop/smartphones.jpg'. Empty = placeholder tile with the icon.
 */
export type ShopCategory = {
  name: string
  slug: string // URL part: /shop/<slug>, also the product JSON file name
  description: string
  to: string
  icon: LucideIcon
  color: string // icon colour
  image?: string
}

export const shopCategories: ShopCategory[] = [
  {
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'Flagship cameras, titanium frames, all-day silicon.',
    to: '/shop/smartphones',
    icon: Smartphone,
    color: '#8b5cf6',
    image: '',
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Workstation power that still fits in a backpack.',
    to: '/shop/laptops',
    icon: Laptop,
    color: '#3b82f6',
    image: '',
  },
  {
    name: 'Headphones',
    slug: 'headphones',
    description: 'Quiet when you want it. Detail when you need it.',
    to: '/shop/headphones',
    icon: Headphones,
    color: '#f97316',
    image: '',
  },
  {
    name: 'Smartwatches',
    slug: 'smartwatches',
    description: 'Health sensors and notifications, on your wrist.',
    to: '/shop/smartwatches',
    icon: Watch,
    color: '#22c55e',
    image: '',
  },
  {
    name: 'Tablets',
    slug: 'tablets',
    description: 'A sketchbook, a studio and a second screen.',
    to: '/shop/tablets',
    icon: Tablet,
    color: '#ec4899',
    image: '',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Chargers, cables and everything in between.',
    to: '/shop/accessories',
    icon: Cable,
    color: '#06b6d4',
    image: '',
  },
]

export const navLinks = [
  { label: 'New In', to: '/new-in' },
  { label: 'PC Builder', to: '/pc-builder' },
  { label: 'Offers', to: '/offers' },
]
