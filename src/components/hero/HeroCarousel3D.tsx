import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { heroSlides } from '../../data/hero'

const ease = [0.65, 0, 0.35, 1] as const
const PANEL = 0.56 // panel width as a fraction of the stage width

/**
 * 3D cylinder carousel: the images sit around a vertical cylinder that turns
 * one step at a time. The front image is the one in focus; the others stay
 * visible behind it, smaller, darker and blurred.
 * The hero owns `turn` so the text on the left stays in step with the front image.
 * On top: a white light ray that sweeps across the front panel on its own
 * loop (it does not restart when the image changes), a soft reflection on
 * the floor, and edge fades so the panels melt into the dark background.
 */
type Props = {
  turn: number // grows without wrapping so the cylinder always spins the same way
  onSelect: (i: number) => void
  onHoverChange: (hovering: boolean) => void
}

export default function HeroCarousel3D({ turn, onSelect, onHoverChange }: Props) {
  const n = heroSlides.length
  const step = 360 / n
  const stageRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  // Cylinder radius depends on the real panel width (translateZ needs px)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const panelW = width * PANEL
  const radius = (panelW / 2 / Math.tan(Math.PI / n)) * 1.15 // a little gap between panels
  const active = ((turn % n) + n) % n
  const panelH = panelW * 1.25 // panels are 4:5
  const stageH = width * 0.8 // stage is 5:4
  const frontLeft = `${50 - (PANEL * 100) / 2}%`
  const activeImage = heroSlides[active].image ?? heroSlides[active].category.image

  return (
    <div
      className="relative mx-auto w-full max-w-[720px]"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* Glow behind the front image */}
      <div
        aria-hidden
        className="absolute inset-x-[15%] top-[10%] bottom-[20%] rounded-full opacity-30 blur-[80px] transition-colors duration-700"
        style={{ backgroundColor: heroSlides[active].category.color }}
      />

      <motion.div
        ref={stageRef}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        // Mask: the outer panels fade to transparent, so they melt into whatever is behind
        className="relative aspect-[5/4] w-full [mask-image:radial-gradient(ellipse_75%_95%_at_50%_50%,black_55%,transparent_100%)]"
        style={{ perspective: width * 2.4 || 1200 }}
      >
        {width > 0 && (
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: 'preserve-3d', z: -radius }}
            animate={{ rotateY: -turn * step }}
            transition={{ duration: 1.1, ease }}
          >
            {heroSlides.map((slide, i) => {
              // 0 = front, 1/5 = either side, 2/4 = further back, 3 = directly behind
              const pos = (((i - active) % n) + n) % n
              const depth = Math.min(pos, n - pos)
              const { icon: Icon, name, color } = slide.category
              return (
                <div
                  key={name}
                  className="absolute top-1/2"
                  style={{
                    width: panelW,
                    left: `${50 - (PANEL * 100) / 2}%`,
                    transform: `translateY(-50%) rotateY(${i * step}deg) translateZ(${radius}px)`,
                  }}
                >
                  <motion.div
                    animate={{
                      opacity: depth === 0 ? 1 : depth === 1 ? 0.6 : 0.4,
                      filter: `brightness(${depth === 0 ? 1 : depth === 1 ? 0.55 : 0.35}) blur(${depth === 0 ? 0 : depth === 1 ? 1.5 : 3}px)`,
                    }}
                    transition={{ duration: 0.9, ease }}
                    onClick={() => onSelect(i)}
                    className={`aspect-[4/5] overflow-hidden rounded-3xl border bg-surface shadow-2xl shadow-black/60 ${
                      depth === 0 ? '' : 'cursor-pointer border-border'
                    }`}
                    style={depth === 0 ? { borderColor: `${color}99` } : undefined}
                  >
                    {(slide.image ?? slide.category.image) ? (
                      <div className="relative h-full w-full">
                        <img src={slide.image ?? slide.category.image} alt={name} className="h-full w-full object-cover" draggable={false} />
                        {/* Fade the bottom into the page and light the top edge, so the photo sits in the scene */}
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent via-35% to-transparent" />
                        <div aria-hidden className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
                      </div>
                    ) : (
                      <div
                        className="flex h-full w-full flex-col items-center justify-center gap-4"
                        style={{ background: `radial-gradient(circle at 50% 40%, ${color}33, var(--color-surface) 70%)` }}
                      >
                        <Icon className="h-1/4 w-1/4" style={{ color }} strokeWidth={1.25} />
                        <span className="text-sm font-medium text-muted">{name}</span>
                      </div>
                    )}
                  </motion.div>
                </div>
              )
            })}
          </motion.div>
        )}

        {/* Light ray over the front panel: a "\" line sweeping bottom-left → top-right on its own loop */}
        {width > 0 && (
          <div
            aria-hidden
            className="pointer-events-none absolute overflow-hidden rounded-3xl"
            style={{ width: panelW, height: panelH, left: frontLeft, top: (stageH - panelH) / 2 }}
          >
            <div className="hero-ray">
              <span className="hero-ray-line" />
            </div>
          </div>
        )}
      </motion.div>

      {/* Reflection of the front image on the floor */}
      {width > 0 && activeImage && (
        <div
          aria-hidden
          className="pointer-events-none absolute overflow-hidden rounded-3xl [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.35),transparent_45%)]"
          style={{ width: panelW, height: panelH, left: frontLeft, top: (stageH + panelH) / 2 + 10 }}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={activeImage}
              src={activeImage}
              alt=""
              className="absolute inset-0 h-full w-full -scale-y-100 object-cover blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease }}
            />
          </AnimatePresence>
        </div>
      )}

      {/* Floor shadow */}
      <div aria-hidden className="mx-auto -mt-[4%] h-6 w-1/2 rounded-[50%] bg-black/70 blur-xl" />

    </div>
  )
}
