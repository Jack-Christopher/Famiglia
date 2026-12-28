import { format } from "date-fns"

/**
 * Las fechas de nacimiento/fallecimiento son fechas sin hora. El backend las
 * guarda como ISO (a veces "YYYY-MM-DD", a veces medianoche UTC). Si las
 * interpretáramos con `new Date()` en zonas UTC-negativas, el día se desplazaría
 * al anterior. Aquí tratamos esos formatos como fecha civil y mostramos el día
 * tal cual se guardó.
 */
const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]00:00(?::00(?:\.0+)?)?Z?)?$/

export function parseFamigliaDate(value?: string | null): Date | null {
  if (!value) return null
  const match = DATE_ONLY_RE.exec(value)
  if (match) {
    const [, year, month, day] = match
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    return Number.isNaN(date.getTime()) ? null : date
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDisplayDate(value?: string | null): string {
  const date = parseFamigliaDate(value)
  return date ? format(date, "dd/MM/yyyy") : ""
}

export function getDisplayYear(value?: string | null): number | null {
  const date = parseFamigliaDate(value)
  return date ? date.getFullYear() : null
}
