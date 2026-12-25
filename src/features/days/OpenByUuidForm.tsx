import { useState, type FormEvent } from 'react'
import { useLocation } from 'wouter'
import { ArrowRight } from 'lucide-react'
import { extractUuid } from '../../lib/format'

export function OpenByUuidForm() {
  const [, setLocation] = useLocation()
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const uuid = extractUuid(input)
    if (!uuid) {
      setError('Cole um UUID válido ou o link completo do dia.')
      return
    }

    setLocation(`/day/${uuid}`)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-sm font-bold text-slate-900">Abrir por código (UUID)</h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Cole o UUID ou o link compartilhado de um dia existente.
      </p>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            if (error) setError(null)
          }}
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:ring-2 focus:ring-france-blue/15"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-france-blue bg-france-blue-soft px-3.5 py-2 text-xs font-semibold text-france-blue transition hover:bg-france-blue hover:text-white"
        >
          Abrir
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {error && (
        <p className="mt-2 text-xs font-medium text-france-red-dark">{error}</p>
      )}
    </section>
  )
}
