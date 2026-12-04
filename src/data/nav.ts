import type { LucideIcon } from 'lucide-react'
import { Cable, Headphones, Laptop, Smartphone, Tablet, Watch } from 'lucide-react'

/**
 * Shop dropdown categories.
 * `image` is the category photo (public/categories/), shown in the Shop menu
 * preview, the home hero carousel and the department tiles. Empty = icon tile.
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
    image: '/categories/smartphones.jpg',
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Workstation power that still fits in a backpack.',
    to: '/shop/laptops',
    icon: Laptop,
    color: '#3b82f6',
    image: '/categories/laptops.jpg',
  },
  {
    name: 'Headphones',
    slug: 'headphones',
    description: 'Quiet when you want it. Detail when you need it.',
    to: '/shop/headphones',
    icon: Headphones,
    color: '#f97316',
    image: '/categories/headphones.jpg',
  },
  {
    name: 'Smartwatches',
    slug: 'smartwatches',
    description: 'Health sensors and notifications, on your wrist.',
    to: '/shop/smartwatches',
    icon: Watch,
    color: '#22c55e',
    image: '/categories/smartwatches.jpg',
  },
  {
    name: 'Tablets',
    slug: 'tablets',
    description: 'A sketchbook, a studio and a second screen.',
    to: '/shop/tablets',
    icon: Tablet,
    color: '#ec4899',
    image: '/categories/tablets.jpg',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Chargers, cables and everything in between.',
    to: '/shop/accessories',
    icon: Cable,
    color: '#06b6d4',
    image: '/categories/accessories.jpg',
  },
]

export const navLinks = [
  { label: 'New In', to: '/new-in' },
  { label: 'PC Builder', to: '/pc-builder' },
  { label: 'Offers', to: '/offers' },
]
