const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const UUID_REGEX =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

export function formatBRL(cents: number): string {
  return brlFormatter.format(cents / 100)
}

export function formatCentsForInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}

/**
 * Converts Brazilian-formatted ("150,50", "1.200,00", "45")
 * or decimal ("150.50") currency strings to integer cents.
 */
export function parseBRLToCents(raw: string): number | null {
  const cleaned = raw.replace(/R\$|\s/g, '').trim()
  if (!cleaned) return null

  let normalized = cleaned

  if (cleaned.includes(',')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    normalized = cleaned.replace(/\./g, '')
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null
  }

  const value = Number(normalized)
  if (!Number.isFinite(value) || value < 0) return null

  return Math.round(value * 100)
}

export function extractUuid(input: string): string | null {
  const match = input.trim().match(UUID_REGEX)
  return match ? match[0].toLowerCase() : null
}

export function formatTime(isoDate: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate))
}

export function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(isoDate))
}
