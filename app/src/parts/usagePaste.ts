import { validateValue } from '../model/usage'

export type PasteResult = { ok: true; values: number[]; firstHour: number } | { ok: false; error: string }

const hh = (hour: number) => `${String(hour).padStart(2, '0')}:00`

/** Reads pasted values (commas, spaces, tabs or new lines, optional % signs). 24 values fill the day; fewer start at `selectedHour`. */
export const parsePastedValues = (text: string, selectedHour: number): PasteResult => {
  const tokens = text.split(/[\s,;]+/).filter(Boolean).map((token) => token.replace(/%$/, ''))
  if (tokens.length === 0) return { ok: false, error: 'Paste at least one value.' }
  const values = tokens.map(Number)
  const notNumber = tokens.findIndex((_, i) => Number.isNaN(values[i]))
  if (notNumber >= 0) return { ok: false, error: `"${tokens[notNumber]}" is not a number. Nothing was changed.` }
  const outside = values.findIndex((value) => validateValue(value) !== null)
  if (outside >= 0) return { ok: false, error: `Value ${outside + 1} (${values[outside]}) is outside 0–100%. Nothing was changed.` }
  if (values.length > 24) return { ok: false, error: `${values.length} values do not fit in one day (24 hours). Nothing was changed.` }
  const firstHour = values.length === 24 ? 0 : selectedHour
  if (firstHour + values.length > 24) {
    return { ok: false, error: `${values.length} values from ${hh(firstHour)} would pass midnight. Select an earlier start hour or paste fewer values.` }
  }
  return { ok: true, values, firstHour }
}
