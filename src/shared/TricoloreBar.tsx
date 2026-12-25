interface TricoloreBarProps {
  heightClass?: string
}

export function TricoloreBar({ heightClass = 'h-1.5' }: TricoloreBarProps) {
  return (
    <div className={`grid w-full grid-cols-3 ${heightClass}`} aria-hidden="true">
      <div className="bg-france-blue" />
      <div className="bg-white" />
      <div className="bg-france-red" />
    </div>
  )
}
