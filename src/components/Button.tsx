import type { ComponentPropsWithoutRef } from 'react'

import { type ButtonSize, type ButtonVariant, buttonStyles } from '@/lib/styles'

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
}

/**
 * Real <button> styled as a pill. Defaults to type="button".
 * For links use `<ExternalLink variant="primary">` (external) or a TanStack
 * `<Link>` with `className={buttonStyles()}` (internal).
 */
export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />
}
