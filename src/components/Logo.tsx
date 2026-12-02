export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display font-bold text-navy ${className}`}>
      <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-navy text-white text-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1" />
        </svg>
      </span>
      <span className="text-lg tracking-tight">SOZO CallOps</span>
    </span>
  )
}
