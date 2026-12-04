import Sparkle from './Sparkle'

const perks = [
  'Ships in 24 hours',
  'Sealed manufacturer warranty',
  'Free express delivery over ₹5000',
  '7-day replacement',
  'Genuine serial numbers',
  'No-cost EMI on cards',
]

/**
 * Two strips of store perks on white: the top one scrolls right → left in
 * black, the one below scrolls left → right in light grey. Hovering a row
 * pauses just that row (see .marquee-track in index.css). Each list is rendered twice and the track slides by half its width,
 * so the loop has no visible seam.
 */
export default function PerksMarquee() {
  const row = (textClass: string, hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {perks.map((perk) => (
        <li key={perk} className="flex items-center">
          <span className={`whitespace-nowrap px-7 text-xl font-semibold tracking-tight sm:px-10 sm:text-2xl ${textClass}`}>
            {perk}
          </span>
          <Sparkle className="h-5 w-5 shrink-0 text-accent sm:h-6 sm:w-6" />
        </li>
      ))}
    </ul>
  )

  return (
    <section
      aria-label="Why shop with Nexora"
      className="perks-marquee relative overflow-hidden bg-white py-6"
    >
      {/* Text fades out at both edges; the white background stays solid */}
      <div className="space-y-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="marquee-track flex w-max">
          {row('text-black', false)}
          {row('text-black', true)}
        </div>
        <div className="marquee-track-reverse flex w-max" aria-hidden>
          {row('text-[#a1a1aa]', true)}
          {row('text-[#a1a1aa]', true)}
        </div>
      </div>
    </section>
  )
}
