import logoSet from '../assets/SozoCallOps Logo Set.png'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <img
      src={logoSet}
      alt="SOZO CallOps"
      className={`block h-10 w-auto object-contain ${className}`}
    />
  )
}
