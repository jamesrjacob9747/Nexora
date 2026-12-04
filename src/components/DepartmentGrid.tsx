import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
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
      className="mt-4 px-8"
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

const tiltSpring = { stiffness: 180, damping: 18, mass: 0.5 }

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
  const reduce = useReducedMotion()

  // Tilt toward the cursor: the side under the pointer dips away from the viewer
  const rotateX = useSpring(0, tiltSpring)
  const rotateY = useSpring(0, tiltSpring)
  const maxTilt = large ? 4 : 7 // degrees; the big tile tilts less so it doesn't feel heavy
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5 // -0.5 … 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    rotateY.set(px * 2 * maxTilt)
    rotateX.set(-py * 2 * maxTilt)
  }
  const onLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div
      className={`aspect-[4/3] lg:aspect-auto ${className}`}
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
    >
      <motion.div
        className="h-full"
        style={{ rotateX, rotateY, transformPerspective: 1000 }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <Link
          to={to}
          data-cursor="explore"
          className="group relative block h-full cursor-none overflow-hidden rounded-[32px] bg-zinc-900"
          aria-label={`Shop ${name}, ${tile.devices} devices`}
        >
          {/* Image (or dark placeholder) zooms slightly on hover */}
          <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
            {tile.image ? (
              <img src={tile.image} alt="" className="h-full w-full object-cover" draggable={false} />
            ) : (
              <div
                className="h-full w-full"
                style={{ background: `radial-gradient(circle at 60% 40%, ${color}40, #18181b 70%)` }}
              />
            )}
          </div>
          {/* Shade at the bottom so the white text stays readable on any image */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

          {/* Top row: frosted icon badge (left) and index (right), on the same line;
              row sits at 20px so the index text itself is 32px from the top */}
          <div className="absolute inset-x-5 top-5 flex items-center justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md">
              <Icon size={16} strokeWidth={1.75} />
            </span>
            <span className="font-mono text-xs tracking-widest text-zinc-400">{pad(index + 1)}</span>
          </div>

          {/* Device count, then the category name */}
          <div className="absolute bottom-5 left-5 right-20">
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
              {tile.devices} {tile.devices === 1 ? 'device' : 'devices'}
            </p>
            <p
              className={`mt-1 font-semibold leading-none tracking-tight text-white ${
                large ? 'text-4xl sm:text-5xl lg:text-[60px]' : 'text-[28px] lg:text-[38px]'
              }`}
            >
              {name}
            </p>
          </div>

          {/* White arrow button, shown on hover */}
          <span
            aria-hidden
            className="absolute bottom-5 right-5 grid h-11 w-11 translate-y-2 scale-75 place-items-center rounded-full bg-white text-black opacity-0 shadow-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100"
          >
            <ArrowUpRight size={18} strokeWidth={2.25} />
          </span>
        </Link>
      </motion.div>
    </motion.div>
  )
}
