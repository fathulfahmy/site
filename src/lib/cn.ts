export type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[]
  | Record<string, boolean | null | undefined>

export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = []

  const visit = (value: ClassValue) => {
    if (!value) return
    if (typeof value === 'string' || typeof value === 'number') {
      classes.push(String(value))
      return
    }
    if (Array.isArray(value)) {
      for (const item of value) visit(item)
      return
    }
    for (const [key, enabled] of Object.entries(value)) {
      if (enabled) classes.push(key)
    }
  }

  for (const input of inputs) visit(input)
  return classes.join(' ')
}
