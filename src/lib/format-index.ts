/**
 * Two-digit catalogue numerals used across the editorial index: navigation,
 * experience rows, skill groups, 404 links and work entries ("01", "25").
 */

/** Formats a positive integer as a two-digit numeral. */
export function formatNumber(value: number): string {
  return String(value).padStart(2, '0')
}

/** Formats a zero-based list index as its 1-based two-digit numeral. */
export function formatIndex(index: number): string {
  return formatNumber(index + 1)
}
