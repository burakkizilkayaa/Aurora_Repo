import { useRef } from 'react'

export type DataMenuProps = {
  onExport: () => void
  onImport: (file: File) => void
  onRestore: () => void
  onLoadExample: () => void
}

const ACTION = 'h-[28px] cursor-pointer rounded-btn border border-ink bg-transparent px-3 text-note font-semibold text-ink hover:bg-brand-shade'

/** Excel export / import and restore for both parts, shown in the header. */
export const DataMenu = ({ onExport, onImport, onRestore, onLoadExample }: DataMenuProps) => {
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <div role="group" aria-label="Data" className="mb-2.5 flex items-center gap-2">
      <button type="button" className={ACTION} onClick={onExport}>Export Excel</button>
      <button type="button" className={ACTION} onClick={() => fileInput.current?.click()}>Import Excel</button>
      <button type="button" className={ACTION} onClick={onLoadExample}>Task 1 example</button>
      <button type="button" className={ACTION} onClick={onRestore}>Restore start</button>
      <input
        ref={fileInput}
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        aria-label="Choose an Excel file to import"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) onImport(file)
        }}
      />
    </div>
  )
}
