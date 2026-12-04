/** Slim four-pointed star with deeply curved sides (Gemini-style sparkle), solid fill. */
export default function Sparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 0C12.5 8.5 15.5 11.5 24 12C15.5 12.5 12.5 15.5 12 24C11.5 15.5 8.5 12.5 0 12C8.5 11.5 11.5 8.5 12 0Z" />
    </svg>
  )
}
