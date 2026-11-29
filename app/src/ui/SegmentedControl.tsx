export type SegmentedOption<T extends string> = { id: T; label: string }

export type SegmentedControlProps<T extends string> = {
  label: string
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** A small "which one" switch, used for the touch selection modes. It only shows on screens without a mouse. */
export const SegmentedControl = <T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) => (
  <div role="group" aria-label={label} className="hidden items-center gap-2 [@media(pointer:coarse)]:flex">
    <span className="font-heading text-note font-semibold text-ink">{label}</span>
    <div className="flex gap-0.5 rounded-field border border-gray-300 bg-white p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-[32px] cursor-pointer rounded-[8px] border-0 px-3 text-ui font-semibold ${value === o.id ? 'bg-brand text-black' : 'bg-transparent text-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  </div>
)
