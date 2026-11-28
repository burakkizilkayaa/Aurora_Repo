import type { Workbook, Worksheet } from 'exceljs'
import {
  MONTHS, initialServices, setAvailability, setOverride, validateSetting,
  type ServiceId, type ServicesState, type Setting,
} from '../model/services'
import { FIRST_DAY, SLOT_COUNT, validateValue, type Patterns } from '../model/usage'
import type { StartRow } from '../model/usageDb'

/**
 * Excel round trip for both parts. One workbook, three data sheets:
 *  - Services       one row per service and month (Part 1)
 *  - Patterns       the three daily patterns, same columns as daily-usage-template.csv (Part 2)
 *  - Start profile  the 336 hourly values, same columns as usage-profile-start.csv (Part 2)
 * Unknown sheets (such as About) are ignored on import.
 */

export type DataSnapshot = { services: ServicesState; patterns: Patterns; series: number[] }

export type ImportedUsage = { patterns: Patterns; startRows: StartRow[] }
export type ImportResult = { services?: ServicesState; usage?: ImportedUsage; sheets: string[]; errors: string[] }

const SERVICE_IDS: ServiceId[] = ['desk', 'event']
const SERVICES_SHEET = 'Services'
const PATTERNS_SHEET = 'Patterns'
const START_SHEET = 'Start profile'
const SERVICES_HEADERS = ['service', 'month', 'available', 'capacity_pct', 'price_gbp', 'default_capacity_pct', 'default_price_gbp']
const PATTERN_HEADERS = ['hour_utc', 'weekday_usage_pct', 'weekend_usage_pct', 'holiday_usage_pct']
const START_HEADERS = ['timestamp_utc', 'usage_pct']

const isoOf = (ms: number) => new Date(ms).toISOString().replace('.000Z', 'Z')
const slotTimestamp = (slot: number) => isoOf(FIRST_DAY + slot * 3600000)
const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`

// ---- export -------------------------------------------------------------------------------------------------

const styleHeader = (sheet: Worksheet, widths: number[]) => {
  sheet.getRow(1).font = { bold: true }
  sheet.views = [{ state: 'frozen', ySplit: 1 }]
  widths.forEach((width, i) => { sheet.getColumn(i + 1).width = width })
}

export const buildWorkbook = async (snapshot: DataSnapshot): Promise<Uint8Array<ArrayBuffer>> => {
  const { Workbook: ExcelWorkbook } = await import('exceljs')
  const book: Workbook = new ExcelWorkbook()

  const about = book.addWorksheet('About')
  about.getColumn(1).width = 110
  ;[
    'Edit the values, save the file, then use Import Excel in the app. Both parts are replaced from the sheets you import.',
    'Services: change available (Yes/No), capacity_pct and price_gbp. Leave price_gbp empty for "not set". default_* columns are for reference only.',
    'A value equal to the default is imported as the default; any other value becomes a custom value.',
    'Patterns and Start profile must be imported together. A start value that differs from its daily pattern becomes an exception.',
    'Usage values are percentages from 0 to 100. Do not change the service names, month names or timestamps.',
  ].forEach((line) => about.addRow([line]))

  const services = book.addWorksheet(SERVICES_SHEET)
  services.addRow(SERVICES_HEADERS)
  SERVICE_IDS.forEach((id) => {
    const service = snapshot.services[id]
    MONTHS.forEach((month, m) => {
      const capacity = service.overrides.capacity[m] ?? service.defaults.capacity
      const price = service.overrides.price[m] ?? service.defaults.price
      services.addRow([service.label, month, service.available[m] ? 'Yes' : 'No', capacity, price, service.defaults.capacity, service.defaults.price])
    })
  })
  styleHeader(services, [18, 8, 11, 14, 12, 22, 20])
  for (let row = 2; row <= 25; row++) {
    services.getCell(row, 3).dataValidation = { type: 'list', allowBlank: false, formulae: ['"Yes,No"'] }
    services.getCell(row, 4).dataValidation = { type: 'decimal', operator: 'between', formulae: [0, 100], allowBlank: false }
    services.getCell(row, 5).dataValidation = { type: 'decimal', operator: 'greaterThanOrEqual', formulae: [0], allowBlank: true }
  }

  const patterns = book.addWorksheet(PATTERNS_SHEET)
  patterns.addRow(PATTERN_HEADERS)
  for (let hour = 0; hour < 24; hour++) {
    patterns.addRow([hourLabel(hour), snapshot.patterns.weekday[hour] ?? 0, snapshot.patterns.weekend[hour] ?? 0, snapshot.patterns.holiday[hour] ?? 0])
  }
  styleHeader(patterns, [12, 20, 20, 20])

  const start = book.addWorksheet(START_SHEET)
  start.addRow(START_HEADERS)
  snapshot.series.forEach((value, slot) => start.addRow([slotTimestamp(slot), value]))
  styleHeader(start, [24, 12])

  return new Uint8Array(await book.xlsx.writeBuffer())
}

// ---- import -------------------------------------------------------------------------------------------------

type Raw = string | number | boolean | Date | null

const plain = (value: unknown): Raw => {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value instanceof Date) return value
  if (typeof value === 'object') {
    if ('result' in value) return plain(value.result)
    if ('richText' in value && Array.isArray(value.richText)) return value.richText.map((part: { text?: string }) => part.text ?? '').join('')
    if ('text' in value) return String(value.text)
  }
  return null
}

const text = (raw: Raw) => (raw === null ? '' : raw instanceof Date ? raw.toISOString() : String(raw).trim())

const toNumber = (raw: Raw): number | null => {
  if (raw === null || raw instanceof Date || typeof raw === 'boolean') return null
  if (typeof raw === 'number') return raw
  const cleaned = raw.replace(/[£%\s]/g, '').replace(',', '.')
  return cleaned === '' ? null : Number(cleaned)
}

const toYesNo = (raw: Raw): boolean | null => {
  if (typeof raw === 'boolean') return raw
  if (typeof raw === 'number') return raw === 1 ? true : raw === 0 ? false : null
  const word = text(raw).toLowerCase()
  if (['yes', 'y', 'true', 'on', '1'].includes(word)) return true
  if (['no', 'n', 'false', 'off', '0'].includes(word)) return false
  return null
}

type Table = { rows: { line: number; cells: Map<string, Raw> }[]; missing: string[] }

/** Reads a sheet into rows keyed by header name. Empty rows are skipped. */
const readTable = (sheet: Worksheet, headers: string[]): Table => {
  const columnOf = new Map<string, number>()
  sheet.getRow(1).eachCell((cell, column) => { columnOf.set(text(plain(cell.value)).toLowerCase(), column) })
  const missing = headers.filter((header) => !columnOf.has(header))
  const rows: Table['rows'] = []
  for (let line = 2; line <= sheet.rowCount; line++) {
    const row = sheet.getRow(line)
    const cells = new Map<string, Raw>()
    headers.forEach((header) => { cells.set(header, plain(row.getCell(columnOf.get(header) ?? 1).value)) })
    if ([...cells.values()].every((value) => value === null || text(value) === '')) continue
    rows.push({ line, cells })
  }
  return { rows, missing }
}

const findSheet = (book: Workbook, name: string) => book.worksheets.find((sheet) => sheet.name.trim().toLowerCase() === name.toLowerCase())

const parseServices = (sheet: Worksheet, errors: string[]): ServicesState | undefined => {
  const table = readTable(sheet, SERVICES_HEADERS.slice(0, 5))
  if (table.missing.length > 0) { errors.push(`${SERVICES_SHEET}: missing column ${table.missing.join(', ')}.`); return undefined }

  const base = initialServices()
  const seen = new Set<string>()
  let state = base
  const before = errors.length

  table.rows.forEach(({ line, cells }) => {
    const where = `${SERVICES_SHEET} row ${line}`
    const label = text(cells.get('service') ?? null)
    const id = SERVICE_IDS.find((candidate) => base[candidate].label.toLowerCase() === label.toLowerCase())
    const month = MONTHS.findIndex((name) => name.toLowerCase() === text(cells.get('month') ?? null).slice(0, 3).toLowerCase())
    if (!id) return void errors.push(`${where}: unknown service "${label}".`)
    if (month < 0) return void errors.push(`${where}: unknown month "${text(cells.get('month') ?? null)}".`)
    if (seen.has(`${id}-${month}`)) return void errors.push(`${where}: ${label} ${MONTHS[month]} appears twice.`)
    seen.add(`${id}-${month}`)

    const available = toYesNo(cells.get('available') ?? null)
    if (available === null) return void errors.push(`${where}: available must be Yes or No.`)
    state = setAvailability(state, id, [month], available)

    const defaults = base[id].defaults
    ;(['capacity', 'price'] as Setting[]).forEach((setting) => {
      const raw = cells.get(setting === 'capacity' ? 'capacity_pct' : 'price_gbp') ?? null
      const value = toNumber(raw)
      if (value === null) {
        if (setting === 'capacity' && text(raw) === '') errors.push(`${where}: capacity_pct is empty.`)
        else if (text(raw) !== '') errors.push(`${where}: ${setting} is not a number.`)
        return
      }
      const problem = validateSetting(setting, value)
      if (problem) return void errors.push(`${where}: ${problem}`)
      if (value !== defaults[setting]) state = setOverride(state, id, setting, [month], value)
    })
  })

  SERVICE_IDS.forEach((id) => MONTHS.forEach((name, month) => {
    if (!seen.has(`${id}-${month}`)) errors.push(`${SERVICES_SHEET}: no row for ${base[id].label} ${name}.`)
  }))
  return errors.length === before ? state : undefined
}

const parsePatterns = (sheet: Worksheet, errors: string[]): Patterns | undefined => {
  const table = readTable(sheet, PATTERN_HEADERS)
  if (table.missing.length > 0) { errors.push(`${PATTERNS_SHEET}: missing column ${table.missing.join(', ')}.`); return undefined }
  if (table.rows.length !== 24) { errors.push(`${PATTERNS_SHEET}: expected 24 hourly rows, found ${table.rows.length}.`); return undefined }

  const patterns: Patterns = { weekday: [], weekend: [], holiday: [] }
  const before = errors.length
  table.rows.forEach(({ line, cells }, hour) => {
    ;(['weekday', 'weekend', 'holiday'] as const).forEach((kind) => {
      const value = toNumber(cells.get(`${kind}_usage_pct`) ?? null)
      const problem = value === null ? 'Enter a number.' : validateValue(value)
      if (problem || value === null) errors.push(`${PATTERNS_SHEET} row ${line} (${hourLabel(hour)}) ${kind}: ${problem ?? 'Enter a number.'}`)
      else patterns[kind].push(value)
    })
  })
  return errors.length === before ? patterns : undefined
}

const sameInstant = (raw: Raw, slot: number) => {
  const expected = FIRST_DAY + slot * 3600000
  if (raw instanceof Date) return raw.getTime() === expected
  const parsed = Date.parse(text(raw))
  return Number.isFinite(parsed) && parsed === expected
}

const parseStart = (sheet: Worksheet, errors: string[]): StartRow[] | undefined => {
  const table = readTable(sheet, START_HEADERS)
  if (table.missing.length > 0) { errors.push(`${START_SHEET}: missing column ${table.missing.join(', ')}.`); return undefined }
  if (table.rows.length !== SLOT_COUNT) { errors.push(`${START_SHEET}: expected ${SLOT_COUNT} hourly rows (5–18 April 2027), found ${table.rows.length}.`); return undefined }

  const rows: StartRow[] = []
  const before = errors.length
  table.rows.forEach(({ line, cells }, slot) => {
    if (!sameInstant(cells.get('timestamp_utc') ?? null, slot)) errors.push(`${START_SHEET} row ${line}: expected ${slotTimestamp(slot)}.`)
    const value = toNumber(cells.get('usage_pct') ?? null)
    const problem = value === null ? 'Enter a number.' : validateValue(value)
    if (problem || value === null) errors.push(`${START_SHEET} row ${line}: ${problem ?? 'Enter a number.'}`)
    else rows.push({ slot, timestamp: slotTimestamp(slot), usagePct: value })
  })
  return errors.length === before ? rows : undefined
}

/** Reads an .xlsx file. Returns null when the bytes are not a workbook. */
export const loadWorkbook = async (data: ArrayBuffer | Uint8Array): Promise<Workbook | null> => {
  const { Workbook: ExcelWorkbook } = await import('exceljs')
  const book: Workbook = new ExcelWorkbook()
  try {
    // exceljs types ask for a Node Buffer; it accepts any byte array in the browser.
    await book.xlsx.load(data as Parameters<typeof book.xlsx.load>[0])
    return book
  } catch {
    return null
  }
}

export const saveWorkbook = async (book: Workbook): Promise<Uint8Array<ArrayBuffer>> => new Uint8Array(await book.xlsx.writeBuffer())

export const parseWorkbook = async (data: ArrayBuffer | Uint8Array): Promise<ImportResult> => {
  const errors: string[] = []
  const book = await loadWorkbook(data)
  if (!book) return { sheets: [], errors: ['This file could not be read. Use an .xlsx file exported from the app.'] }

  const servicesSheet = findSheet(book, SERVICES_SHEET)
  const patternsSheet = findSheet(book, PATTERNS_SHEET)
  const startSheet = findSheet(book, START_SHEET)
  const sheets = [servicesSheet && SERVICES_SHEET, patternsSheet && PATTERNS_SHEET, startSheet && START_SHEET].filter((name): name is string => Boolean(name))
  if (sheets.length === 0) return { sheets, errors: ['No Services, Patterns or Start profile sheet found.'] }
  if (Boolean(patternsSheet) !== Boolean(startSheet)) errors.push('Patterns and Start profile must be imported together.')

  const services = servicesSheet ? parseServices(servicesSheet, errors) : undefined
  const patterns = patternsSheet && startSheet ? parsePatterns(patternsSheet, errors) : undefined
  const startRows = patternsSheet && startSheet ? parseStart(startSheet, errors) : undefined

  if (errors.length > 0) return { sheets, errors }
  return { services, usage: patterns && startRows ? { patterns, startRows } : undefined, sheets, errors }
}
