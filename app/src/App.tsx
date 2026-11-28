import { useState } from 'react'
import { ServiceConfig } from './parts/ServiceConfig'
import { UsageEditor } from './parts/UsageEditor'

const TABS = ['Part 1 · Service configuration', 'Part 2 · Usage profile editor'] as const

export const App = () => {
  const [tab, setTab] = useState<0 | 1>(0)
  return (
    <main className="mx-auto max-w-7xl p-4">
      <h1 className="text-xl font-bold">Shared-workspace planning tool</h1>
      <div role="tablist" className="my-3 flex gap-2 border-b">
        {TABS.map((label, i) => (
          <button key={label} role="tab" aria-selected={tab === i} onClick={() => setTab(i as 0 | 1)}
            className={`border-b-2 px-3 py-2 text-sm ${tab === i ? 'border-blue-700 font-semibold' : 'border-transparent text-slate-600'}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 0 ? <ServiceConfig /> : <UsageEditor />}
    </main>
  )
}
