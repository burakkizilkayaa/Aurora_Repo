export type ValueCheck = {
  values: number[]
  /** The first problem, in words, naming which value it is. Null when every value is a number from 0 to 100. */
  problem: string | null
  /** The same list with out-of-range values capped to 0–100, offered as a one-tap fix. Null when a value is not a number. */
  fixedText: string | null
}

const clamp = (value: number) => Math.min(100, Math.max(0, value))

/** Reads typed values ("65" or "20, 30, 40") and says exactly what is wrong with them. */
export const checkValueText = (text: string): ValueCheck => {
  const tokens = text.split(',').map((token) => token.trim()).filter(Boolean)
  const values = tokens.map(Number)
  const at = values.findIndex((value) => Number.isNaN(value) || value < 0 || value > 100)
  if (at < 0) return { values, problem: null, fixedText: null }
  const token = tokens[at] ?? ''
  const value = values[at] ?? 0
  const prefix = tokens.length > 1 ? `Value ${at + 1} of ${tokens.length}: ` : ''
  const problem = Number.isNaN(value) ? `${prefix}"${token}" is not a number.` : `${prefix}${token}% is ${value > 100 ? 'above 100%' : 'below 0%'}.`
  return { values, problem, fixedText: values.some(Number.isNaN) ? null : values.map(clamp).join(', ') }
}
