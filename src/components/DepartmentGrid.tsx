import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { departmentTiles, type DepartmentTile } from '../data/departments'

const ease = [0.22, 1, 0.36, 1] as const
const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Six department tiles:
 *   ┌───────────────┬──────────┐
 *   │               │ Laptops  │
 *   │  Smartphones  ├──────────┤
 *   │   (~60%)      │Headphones│
 *   ├────────┬──────┴─┬────────┤
 *   │ Watches│ Tablets│ Access.│
 *   └────────┴────────┴────────┘
 * Stacks into one column on small screens.
 */
export default function DepartmentGrid() {
  const [phones, laptops, headphones, ...bottom] = departmentTiles

  return (
    <motion.div
      className="mt-2 px-4"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
    >
      <div className="grid gap-3 lg:h-[560px] lg:grid-cols-[3fr_2fr] lg:grid-rows-2">
        <Tile tile={phones} index={0} className="lg:row-span-2" large />
        <Tile tile={laptops} index={1} />
        <Tile tile={headphones} index={2} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:h-[280px]">
        {bottom.map((tile, i) => (
          <Tile key={tile.category.name} tile={tile} index={i + 3} />
        ))}
      </div>
    </motion.div>
  )
}

function Tile({
  tile,
  index,
  className = '',
  large = false,
}: {
  tile: DepartmentTile
  index: number
  className?: string
  large?: boolean
}) {
  const { name, to, icon: Icon, color } = tile.category
  return (
    <motion.div
      className={`aspect-[4/3] lg:aspect-auto ${className}`}
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
    >
      <Link
        to={to}
        className="group relative block h-full overflow-hidden rounded-2xl bg-zinc-100"
        aria-label={`Shop ${name}`}
      >
        {/* Image (or placeholder) zooms slightly on hover */}
        <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
          {tile.image ? (
            <img src={tile.image} alt="" className="h-full w-full object-cover" draggable={false} />
          ) : (
            <div
              className="grid h-full w-full place-items-center"
              style={{ background: `radial-gradient(circle at 50% 45%, ${color}26, #f4f4f5 70%)` }}
            >
              <Icon
                className={large ? 'h-28 w-28' : 'h-14 w-14'}
                style={{ color }}
                strokeWidth={large ? 1 : 1.25}
              />
            </div>
          )}
        </div>

        {/* Number, name and arrow */}
        <span className="absolute left-5 top-4 font-mono text-xs tracking-widest text-zinc-500">{pad(index + 1)}</span>
        <span
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-black shadow-sm transition-transform duration-300 group-hover:scale-110"
        >
          <ArrowRight
            size={16}
            strokeWidth={2.25}
            className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45"
          />
        </span>
        <span
          className={`absolute bottom-4 left-5 font-semibold tracking-tight text-black ${
            large ? 'text-3xl' : 'text-xl'
          }`}
        >
          {name}
        </span>
      </Link>
    </motion.div>
  )
}
