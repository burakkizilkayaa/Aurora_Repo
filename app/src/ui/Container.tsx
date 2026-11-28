import type { ReactNode } from 'react'

export type ContainerProps = {
  /** "page" is 1170px, "wide" is 1280px (the site's two main widths). */
  width?: 'page' | 'wide'
  className?: string
  children: ReactNode
}

const WIDTH_CLASS = {
  page: 'max-w-[var(--container-page)]',
  wide: 'max-w-[var(--container-wide)]',
} as const

export const Container = ({ width = 'wide', className = '', children }: ContainerProps) => (
  <div className={`mx-auto w-full px-4 md:px-8 ${WIDTH_CLASS[width]} ${className}`}>{children}</div>
)
