import { shopCategories, type ShopCategory } from './nav'

/**
 * Images for the Departments grid, in grid order:
 * Smartphones (big, top left), Laptops and Headphones (stacked on the right),
 * then Smartwatches, Tablets, Accessories along the bottom.
 * To add the images: put them in public/departments/ and set `image`,
 * e.g. image: '/departments/smartphones.jpg'. Empty = placeholder tile.
 * `devices` is the count shown on the tile ("6 devices").
 */
export type DepartmentTile = { category: ShopCategory; devices: number; image?: string }

const cat = (name: string) => {
  const c = shopCategories.find((x) => x.name === name)
  if (!c) throw new Error(`Unknown shop category: ${name}`)
  return c
}

export const departmentTiles: DepartmentTile[] = [
  { category: cat('Smartphones'), devices: 6, image: '' },
  { category: cat('Laptops'), devices: 2, image: '' },
  { category: cat('Headphones'), devices: 5, image: '' },
  { category: cat('Smartwatches'), devices: 2, image: '' },
  { category: cat('Tablets'), devices: 2, image: '' },
  { category: cat('Accessories'), devices: 7, image: '' },
]
