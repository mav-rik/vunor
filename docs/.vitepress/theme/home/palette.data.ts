import { generatePalette } from 'vunor/palette'

/** The default colours, computed by Vunor when the site is built. */
export default {
  load: () => generatePalette().colors as Record<string, string>,
}
export declare const data: Record<string, string>
