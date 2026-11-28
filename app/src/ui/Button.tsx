import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'dark' | 'yellow' | 'white' | 'outline'
export type ButtonSize = 'md' | 'sm'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  dark: 'bg-ink text-white border-transparent hover:bg-ink-muted',
  yellow: 'bg-brand text-black border-transparent hover:bg-brand-shade hover:shadow-brand',
  white: 'bg-white text-ink border-gray-300 hover:bg-gray-100',
  outline: 'bg-transparent text-black border-black hover:bg-black hover:text-white',
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  md: 'min-h-[46px] px-[25px] py-[10px] text-ui',
  sm: 'h-[38px] px-4 text-ui',
}

export const Button = ({ variant = 'dark', size = 'md', className = '', type = 'button', ...rest }: ButtonProps) => (
  <button
    type={type}
    className={`inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-btn border font-heading font-semibold transition-all duration-200 ease-in disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`}
    {...rest}
  />
)
