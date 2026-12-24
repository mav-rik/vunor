/** The contrast of two hex colours, by the WCAG formula. */
export function contrast(a: string, b: string): number {
  const [dark, light] = [luminance(a), luminance(b)].toSorted((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** What the accessibility standard WCAG AA asks of normal text. */
export const ENOUGH = 4.5

/** Rounded down: 4.49 must not read as 4.5. */
export const ratio = (value: number) => (Math.floor(value * 10) / 10).toFixed(1)
