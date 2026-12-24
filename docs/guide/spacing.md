---
description: The seven gap sizes of Vunor, the height of buttons and fields, rounding, and larger controls on touch screens.
---

# Spacing

Vunor has seven gap sizes with names instead of numbers.

@example theme/Gaps

| Name   | Size    | At 16px |
| ------ | ------- | ------- |
| `$xxs` | 0.236em | 4px     |
| `$xs`  | 0.382em | 6px     |
| `$s`   | 0.618em | 10px    |
| `$m`   | 1em     | 16px    |
| `$l`   | 1.618em | 26px    |
| `$xl`  | 2.618em | 42px    |
| `$xxl` | 4.236em | 68px    |

They work wherever UnoCSS takes a size: `p-$m`, `mt-$l`, `gap-$s`, `w-$xxl`, `top-$xs`. Each is 1.618 times the one before, the golden ratio. They are in `em`, so gaps grow with the text around them.

Change the ratio for a tighter or a wider app:

```ts
presetVunor({ spacingFactor: 1.4 })
```

`$m` stays `1em`; the others move closer to it.

## Control height

Buttons and fields are one _fingertip_ high, 3em by default. A class changes it for everything inside an element:

@example theme/Fingertip

| Class                                   | What it does                                                               |
| --------------------------------------- | -------------------------------------------------------------------------- |
| `fingertip-xs`, `-s`, `-m`, `-l`, `-xl` | Sets the height for the controls inside: 1.854em, 2.358em, 3em, 3.5em, 4em |
| `h-fingertip`                           | One control high. Also `size-fingertip`, `min-h-fingertip`                 |
| `h-fingertip-s`                         | This size, whatever the height around it                                   |

```ts
presetVunor({ fingertip: { m: '2.5em' } })
```

## Larger controls on touch screens {#touch-screens}

The heights are CSS variables, so one rule in your CSS changes them for touch only:

```css
@media (pointer: coarse) {
  html:root {
    --v-fingertip: 44px;
    --v-fingertip-half: 22px;
    --v-fingertip-s: 44px;
    --v-fingertip-m: 44px;
  }
}
```

Write `html:root`, not `:root`, so that your rule wins over Vunor's.

## Rounding

@example theme/Radius

One option sets them all:

```ts
presetVunor({ baseRadius: '1em' })
```

| Class                    | Size                             | Used for                                     |
| ------------------------ | -------------------------------- | -------------------------------------------- |
| `rounded-r0`             | 2 to 4px                         | Checkboxes, small marks                      |
| `rounded-base`           | `baseRadius`, 0.618em by default | Buttons and fields. `rounded-r1` is the same |
| `rounded-r2`             | 1.5 ×                            | Popups and messages                          |
| `rounded-r3`             | 2 ×                              | Large panels                                 |
| `rounded-r4`             | 2.5 ×                            | Very large panels                            |
| `rounded-fingertip-half` | half a control                   | Pills                                        |

`baseRadius: '0'` makes them all square, except `rounded-fingertip-half` and the corners of [cards](/guide/cards), which follow their heading.

## Pitfalls

- Don't forget the `$`: `p-m` is not `p-$m`.
- `h-[40px]` does not follow the settings. Use `h-fingertip` or a named size.

## Next steps

- [Typography](/guide/typography)
- [Buttons](/guide/buttons)
- [Theme Settings](/guide/theme-settings)
