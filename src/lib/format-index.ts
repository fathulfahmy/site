export function formatNumber(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatIndex(index: number): string {
  return formatNumber(index + 1)
}
