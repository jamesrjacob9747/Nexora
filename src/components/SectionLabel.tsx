/** Small purple section label with a short line before it: "—— WHY NEXORA". */
export default function SectionLabel({ id, children, className = '' }: { id?: string; children: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span aria-hidden className="h-px w-7 bg-accent" />
      <h2 id={id} className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
        {children}
      </h2>
    </div>
  )
}
