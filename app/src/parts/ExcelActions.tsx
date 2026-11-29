import { useRef } from 'react'
import { DownloadIcon, UploadIcon } from '../ui'

export type ExcelActionsProps = {
  onExport: () => void
  onImport: (file: File) => void
}

const ICON_BUTTON = 'inline-flex size-[28px] cursor-pointer items-center justify-center rounded-btn border border-ink/25 bg-white/70 text-ink hover:bg-white'

/** Export and import of the whole workbook (both parts), as two small icon buttons for the header. */
export const ExcelActions = ({ onExport, onImport }: ExcelActionsProps) => {
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <div role="group" aria-label="Excel" className="flex items-center gap-1.5">
      <button type="button" className={ICON_BUTTON} onClick={onExport} aria-label="Export Excel" title="Export Excel (both parts)">
        <DownloadIcon />
      </button>
      <button type="button" className={ICON_BUTTON} onClick={() => fileInput.current?.click()} aria-label="Import Excel" title="Import Excel (both parts)">
        <UploadIcon />
      </button>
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
