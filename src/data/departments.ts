import { shopCategories, type ShopCategory } from './nav'

/**
 * Images for the Departments grid, in grid order:
 * Smartphones (big, top left), Laptops and Headphones (stacked on the right),
 * then Smartwatches, Tablets, Accessories along the bottom.
 * To add the images: put them in public/departments/ and set `image`,
 * e.g. image: '/departments/smartphones.jpg'. Empty = placeholder tile.
 */
export type DepartmentTile = { category: ShopCategory; image?: string }

const cat = (name: string) => {
  const c = shopCategories.find((x) => x.name === name)
  if (!c) throw new Error(`Unknown shop category: ${name}`)
  return c
}

export const departmentTiles: DepartmentTile[] = [
  { category: cat('Smartphones'), image: '' },
  { category: cat('Laptops'), image: '' },
  { category: cat('Headphones'), image: '' },
  { category: cat('Smartwatches'), image: '' },
  { category: cat('Tablets'), image: '' },
  { category: cat('Accessories'), image: '' },
]
