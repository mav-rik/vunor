---
description: Give buttons, links and other clickable things one of five looks, in any colour, with a shape, an icon and a disabled state.
---

# Buttons

A button is three choices: a look (`c8-*`), a shape (`btn`) and a colour (`scope-*`).

@example build/Buttons

| Look          | Use it for                                                          |
| ------------- | ------------------------------------------------------------------- |
| `c8-filled`   | The main action. White text on shade 600                            |
| `c8-outlined` | A second action                                                     |
| `c8-light`    | A quiet action, on a pale ground of its colour                      |
| `c8-flat`     | Actions in a toolbar or a list. The ground appears on hover         |
| `c8-chrome`   | "Cancel" next to a coloured button: it stays neutral in every scope |

A look brings the colours for hover, press, keyboard focus and disabled, in light and dark mode. On a touch screen hover is left out, so a button does not stay marked after a tap.

## Colours

@example build/ButtonScopes

The scope can also stand on an element around the buttons.

## Shapes and icons

@example build/ButtonShapes

| Class                                         | What it does                                    |
| --------------------------------------------- | ----------------------------------------------- |
| `btn`                                         | Height, padding, centred content, bold text     |
| `btn-round`                                   | Fully rounded ends                              |
| `btn-square`                                  | As wide as high, for one icon                   |
| `btn-icon`, `btn-icon-left`, `btn-icon-right` | Size and place of an icon                       |
| `btn-label`                                   | Text that is cut with "…" when there is no room |

Give a button without text an `aria-label`. The icons here are the site's own; [Icons](/guide/icons) shows how to get yours.

## Disabled

`disabled`, `aria-disabled="true"` and `data-disabled` all count. Hover and press then do nothing. Take `aria-disabled` when the button should still get the keyboard focus.

## Links and other elements

The classes work on any element:

```html
<a href="/pricing" class="scope-primary c8-flat btn">Prices</a>
```

Without `btn` you get the colours alone, for example for a clickable card or a row in a list.

## In Vue

`<VuButton>` brings `btn` along and adds a loading state and links: [Button](/components/actions#button).

## Pitfalls

- `c8-filled` without `btn` has no height or padding.
- Don't add `dark:` colours of your own: the looks already have them.

## Next steps

- [Change and Merge Shortcuts](/guide/custom-styles) changes the look of all buttons.
- [Colours](/guide/colors)
