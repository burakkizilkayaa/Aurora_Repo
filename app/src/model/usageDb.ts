import startCsv from '../usage-profile-start.csv?raw'
import templateCsv from '../daily-usage-template.csv?raw'
import { SLOT_COUNT, dayKind, dayOf, hourOf, parsePatterns, type PatternKind, type Patterns, type UsageState } from './usage'

/**
 * Browser database (IndexedDB) for the usage profile.
 *
 *  - `patterns`      the three daily patterns, seeded from daily-usage-template.csv
 *  - `start_profile` the 336 supplied starting values, seeded from usage-profile-start.csv
 *  - `edits`         the manager's saved edits (one record)
 *
 * The two CSVs are never added together. The start profile is the effective result of the patterns plus
 * the existing exception, so the exception is derived as "where the start profile differs from its pattern".
 */

export type StartRow = { slot: number; timestamp: string; usagePct: number }
export type Seed = { patterns: Patterns; startRows: StartRow[] }

const KINDS: PatternKind[] = ['weekday', 'weekend', 'holiday']

export const parseStartProfile = (csv: string): StartRow[] =>
  csv.trim().split('\n').slice(1).map((line, slot) => {
    const [timestamp = '', pct = ''] = line.split(',')
    return { slot, timestamp: timestamp.trim(), usagePct: Number(pct) }
  })

export const buildSeed = (templateText: string, startText: string): Seed => {
  const startRows = parseStartProfile(startText)
  if (startRows.length !== SLOT_COUNT) throw new Error(`Start profile has ${startRows.length} rows, expected ${SLOT_COUNT}.`)
  return { patterns: parsePatterns(templateText), startRows }
}

/** Slots where the supplied start value differs from the daily pattern that applies to that day. */
export const exceptionsFrom = (patterns: Patterns, rows: StartRow[]): Record<number, number> => {
  const exceptions: Record<number, number> = {}
  rows.forEach((row) => {
    const base = patterns[dayKind(dayOf(row.slot))][hourOf(row.slot)] ?? 0
    if (base !== row.usagePct) exceptions[row.slot] = row.usagePct
  })
  return exceptions
}

export const baselineFrom = (seed: Seed): UsageState => ({
  patterns: seed.patterns,
  rangeEdits: [],
  exceptions: exceptionsFrom(seed.patterns, seed.startRows),
  nextId: 1,
})

// ---- IndexedDB plumbing -------------------------------------------------------------------------------------

const DB_NAME = 'aurora-usage'
const EDITS_KEY = 'usage'

const wrap = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const finished = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })

/** Where the stored baseline came from, so supplied data can be refreshed when the CSV files change. */
export type SeedMeta = { source: 'supplied' | 'imported'; fingerprint: string }

const META_KEY = 'seed-meta'

const fingerprintOf = (...texts: string[]) => {
  let hash = 5381
  texts.join('\u0000').split('').forEach((ch) => { hash = ((hash << 5) + hash + ch.charCodeAt(0)) | 0 })
  return `${texts.reduce((sum, t) => sum + t.length, 0)}:${hash}`
}

const suppliedMeta = (): SeedMeta => ({ source: 'supplied', fingerprint: fingerprintOf(templateCsv, startCsv) })

const readMeta = async (db: IDBDatabase) =>
  (await wrap(db.transaction('edits').objectStore('edits').get(META_KEY) as IDBRequest<SeedMeta | undefined>)) ?? null

/** Replaces the stored patterns and start profile. Saved edits are cleared because they belong to the old baseline. */
export const writeSeed = async (db: IDBDatabase, seed: Seed, meta: SeedMeta) => {
  const tx = db.transaction(['patterns', 'start_profile', 'edits'], 'readwrite')
  tx.objectStore('patterns').clear()
  tx.objectStore('start_profile').clear()
  KINDS.forEach((kind) => tx.objectStore('patterns').put({ kind, values: seed.patterns[kind] }))
  seed.startRows.forEach((row) => tx.objectStore('start_profile').put(row))
  tx.objectStore('edits').delete(EDITS_KEY)
  tx.objectStore('edits').put(meta, META_KEY)
  await finished(tx)
}

export const suppliedSeed = () => buildSeed(templateCsv, startCsv)

export const writeSuppliedSeed = (db: IDBDatabase) => writeSeed(db, suppliedSeed(), suppliedMeta())

/** Seeds an empty database, and refreshes supplied data when the CSV files have changed since it was stored. */
const ensureSeed = async (db: IDBDatabase) => {
  const count = await wrap(db.transaction('patterns').objectStore('patterns').count())
  const meta = await readMeta(db)
  if (count === 0 || (meta?.source !== 'imported' && meta?.fingerprint !== suppliedMeta().fingerprint)) await writeSuppliedSeed(db)
}

export const openUsageDb = async (): Promise<IDBDatabase> => {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1)
    open.onupgradeneeded = () => {
      open.result.createObjectStore('patterns', { keyPath: 'kind' })
      open.result.createObjectStore('start_profile', { keyPath: 'slot' })
      open.result.createObjectStore('edits')
    }
    open.onsuccess = () => resolve(open.result)
    open.onerror = () => reject(open.error)
  })
  await ensureSeed(db)
  return db
}

/** The starting profile as stored in the database (patterns + derived exception, no edits). */
export const loadBaseline = async (db: IDBDatabase): Promise<UsageState> => {
  const patternRows = await wrap(db.transaction('patterns').objectStore('patterns').getAll() as IDBRequest<{ kind: PatternKind; values: number[] }[]>)
  const startRows = await wrap(db.transaction('start_profile').objectStore('start_profile').getAll() as IDBRequest<StartRow[]>)
  const patterns = Object.fromEntries(patternRows.map((r) => [r.kind, r.values])) as Patterns
  return baselineFrom({ patterns, startRows })
}

export const loadEdits = async (db: IDBDatabase): Promise<UsageState | null> =>
  (await wrap(db.transaction('edits').objectStore('edits').get(EDITS_KEY) as IDBRequest<UsageState | undefined>)) ?? null

export const saveEdits = async (db: IDBDatabase, state: UsageState) => {
  const tx = db.transaction('edits', 'readwrite')
  tx.objectStore('edits').put(state, EDITS_KEY)
  await finished(tx)
}

export const clearEdits = async (db: IDBDatabase) => {
  const tx = db.transaction('edits', 'readwrite')
  tx.objectStore('edits').delete(EDITS_KEY)
  await finished(tx)
}
