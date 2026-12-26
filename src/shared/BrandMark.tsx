import { Link } from 'wouter'

interface BrandMarkProps {
  size?: 'sm' | 'lg'
}

export function BrandMark({ size = 'sm' }: BrandMarkProps) {
  const isLarge = size === 'lg'

  return (
    <Link href="/" className="inline-flex flex-col items-center">
      <span
        className={`font-serif font-bold tracking-tight text-white ${
          isLarge ? 'text-2xl' : 'text-lg'
        }`}
      >
        Le Registre.
      </span>
      <span
        className={`mt-1 flex overflow-hidden rounded-full ring-1 ring-white/40 ${
          isLarge ? 'h-1.5 w-9' : 'h-1.5 w-7'
        }`}
        aria-hidden="true"
      >
        <span className="w-1/3 bg-france-blue" />
        <span className="w-1/3 bg-white" />
        <span className="w-1/3 bg-france-red" />
      </span>
    </Link>
  )
}
