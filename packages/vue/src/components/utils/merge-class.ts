/**
 * Represents the possible types for CSS classes in Vue components.
 * Can be a string, an object with string keys and boolean or undefined values, or a list of
 * them, in which a condition may leave `false` or `undefined`.
 */
export type TVueCssClass = string | Record<string, boolean | undefined> | TVueCssClassItem[]
export type TVueCssClassItem =
  | string
  | Record<string, boolean | undefined>
  | false
  | null
  | undefined

/**
 * Merges CSS classes from various input types into a single object.
 *
 * @param {...(TVueCssClass | undefined)[]} args - CSS classes to merge. Can be strings, arrays of strings, objects, or undefined.
 * @returns {Record<string, boolean>} An object where keys are CSS class names and values are boolean flags.
 */
export function mergeCssClasses(
  ...args: Array<TVueCssClass | TVueCssClassItem>
): Record<string, boolean> {
  const result: Record<string, boolean> = {}

  for (const arg of args) {
    if (!arg) {
      continue
    }
    if (typeof arg === 'string') {
      result[arg] = true
    } else if (Array.isArray(arg)) {
      Object.assign(result, mergeCssClasses(...arg))
    } else if (typeof arg === 'object') {
      Object.assign(result, arg)
    }
  }

  return result
}
