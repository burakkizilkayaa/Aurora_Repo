import { useId, type InputHTMLAttributes } from 'react'

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string
  hint?: string
  error?: string | null
}

export const Field = ({ label, hint, error, className = '', ...rest }: FieldProps) => {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-heading text-caption font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className={`w-full rounded-field border bg-white px-3 py-0.5 leading-[22px] text-ui text-ink placeholder:text-gray-600 ${error ? 'border-orange border-2' : 'border-gray-600'} ${className}`}
        {...rest}
      />
      {hint && !error && <p id={hintId} className="text-note text-gray-600">{hint}</p>}
      {error && <p id={errorId} role="alert" className="text-caption font-semibold text-[#a84a00]">{error}</p>}
    </div>
  )
}
