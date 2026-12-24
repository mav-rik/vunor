/** The hue of a hex colour (0 to 359), its saturation and its lightness (0 to 1). */
function toHsl(hex: string): [hue: number, saturation: number, lightness: number] {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const range = max - min
  const lightness = (max + min) / 2
  if (range === 0) return [0, 0, lightness]
  const sector =
    max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4
  return [Math.round(sector * 60) % 360, range / (1 - Math.abs(2 * lightness - 1)), lightness]
}

export const hue = (hex: string) => toHsl(hex)[0]

export function hslToHex(degrees: number, saturation: number, lightness: number): string {
  const channel = (n: number) => {
    const k = (n + degrees / 30) % 12
    const range = saturation * Math.min(lightness, 1 - lightness)
    const value = lightness - range * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

/** The same colour with another hue. A grey gets some saturation, or the hue would not show. */
export function withHue(hex: string, degrees: number): string {
  const [, saturation, lightness] = toHsl(hex)
  return hslToHex(degrees, Math.max(saturation, 0.3), lightness)
}
