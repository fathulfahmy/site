import type { ComponentPropsWithoutRef } from 'react'

import { type ButtonSize, type ButtonVariant, buttonStyles } from '@/lib/styles'

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />
}
