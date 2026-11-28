import { useCallback, useEffect, useRef, useState } from 'react'
import { initialUsage, type UsageState } from '../model/usage'
import { baselineFrom, clearEdits, loadBaseline, loadEdits, openUsageDb, saveEdits, suppliedSeed, writeSeed, writeSuppliedSeed, type Seed } from '../model/usageDb'

export type StoreStatus = 'loading' | 'saved' | 'memory'

/**
 * Usage state backed by IndexedDB: saved edits come back after a reload, Reset returns to the seeded
 * starting profile. If the browser blocks storage the editor keeps working in memory.
 */
export type UsageStore = ReturnType<typeof useUsageStore>

export const useUsageStore = () => {
  const [usage, setUsage] = useState<UsageState>(initialUsage)
  const [status, setStatus] = useState<StoreStatus>('loading')
  const db = useRef<IDBDatabase | null>(null)

  useEffect(() => {
    let alive = true
    openUsageDb()
      .then(async (opened) => {
        const saved = await loadEdits(opened)
        const baseline = saved ? null : await loadBaseline(opened)
        if (!alive) return opened.close()
        db.current = opened
        setUsage(saved ?? baseline ?? initialUsage())
        setStatus('saved')
      })
      .catch(() => { if (alive) setStatus('memory') })
    return () => {
      alive = false
      db.current?.close()
      db.current = null
    }
  }, [])

  useEffect(() => {
    if (!db.current) return
    saveEdits(db.current, usage).catch(() => setStatus('memory'))
  }, [usage])

  const reset = useCallback(async () => {
    if (db.current) {
      try {
        await clearEdits(db.current)
        setUsage(await loadBaseline(db.current))
        return
      } catch {
        setStatus('memory')
      }
    }
    setUsage(initialUsage())
  }, [])

  /** Makes an imported patterns + start profile the new baseline. Saved edits are cleared. */
  const replaceBaseline = useCallback(async (seed: Seed) => {
    if (db.current) {
      try {
        await writeSeed(db.current, seed, { source: 'imported', fingerprint: 'imported' })
      } catch {
        setStatus('memory')
      }
    }
    setUsage(baselineFrom(seed))
  }, [])

  /** Returns to the supplied CSV data. */
  const restoreSupplied = useCallback(async () => {
    if (db.current) {
      try {
        await writeSuppliedSeed(db.current)
      } catch {
        setStatus('memory')
      }
    }
    setUsage(baselineFrom(suppliedSeed()))
  }, [])

  return { usage, setUsage, status, reset, replaceBaseline, restoreSupplied }
}
