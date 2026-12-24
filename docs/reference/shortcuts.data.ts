import { vunorShortcuts } from 'vunor/theme'

/** The names of all shortcuts, grouped by their beginning. From the package itself. */
const GROUPS: Array<[title: string, names: RegExp]> = [
  ['Button', /^btn/],
  ['Clickable looks', /^c8/],
  ['Input', /^(i8|segmented)/],
  ['Select', /^select/],
  ['Combobox', /^combobox/],
  ['Checkbox', /^checkbox/],
  ['RadioGroup', /^rb-/],
  ['Slider', /^slider/],
  ['DatePicker, Calendar', /^(calendar|date-picker)/],
  ['Menu', /^menu/],
  ['Tabs', /^tab/],
  ['Dialog', /^dialog/],
  ['AppToasts', /^toast/],
  ['Progress and spinners', /^(progress|loading|inner-loading)/],
  ['Card, popup', /^(card|popup|shadow)/],
  ['Helpers', /./],
]

export default {
  load(): Array<[string, string[]]> {
    const left = new Set(Object.keys(vunorShortcuts()))
    return GROUPS.map(([title, pattern]) => {
      const names = [...left].filter(name => pattern.test(name))
      for (const name of names) {
        left.delete(name)
      }
      return [title, names]
    })
  },
}
export declare const data: Array<[string, string[]]>
