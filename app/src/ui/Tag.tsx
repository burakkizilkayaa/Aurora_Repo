export type TagProps = {
  label: string
  /** Any CSS colour, shown as a swatch so legends match the chart or grid. */
  swatch?: string
  /** Dashed swatch for previews and other not-yet-applied states. */
  dashed?: boolean
}

export const Tag = ({ label, swatch, dashed = false }: TagProps) => (
  <span className="inline-flex items-center gap-2 rounded-sm border border-line bg-white px-2.5 py-1 text-caption text-ink-soft">
    {swatch && (
      <span
        aria-hidden
        className="inline-block size-3 rounded-[3px] outline outline-1 -outline-offset-1 outline-gray-300"
        style={dashed ? { border: `2px dashed ${swatch}` } : { background: swatch }}
      />
    )}
    {label}
  </span>
)
