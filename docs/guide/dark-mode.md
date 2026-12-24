---
description: Turn dark mode on with one class, keep a part of the page always dark, and write styles of your own for both modes.
---

# Dark Mode

The classes of Vunor work in both modes. Dark mode is on inside every element with the class `dark`:

```html
<html class="dark">
```

That is all. `layer-*`, `surface-*`, `c8-*`, the fields and the components change by themselves: they name [a meaning, not a colour](/guide/the-main-idea).

## Follow the system, or a switch

Vunor does not set the class. This script follows the system and remembers a choice. Put it in the `<head>`, so that the page does not flash:

```html
<script>
  const saved = localStorage.getItem('theme')
  const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark)
</script>
```

A switch then toggles the class and saves the choice:

```ts
function setDark(on: boolean) {
  document.documentElement.classList.toggle('dark', on)
  localStorage.setItem('theme', on ? 'dark' : 'light')
}
```

## A part that is always dark

@example theme/DarkPart

Put a `layer-*` on the same element or inside, so that the ground is dark, too.

There is no class for the opposite, a light part on a dark page.

## Colours of your own

Prefer names that know both modes: `text-current-muted`, `border`, `bg-current-hover`. Where you need two shades, write both:

```html
<div class="bg-scope-color-100 dark:bg-scope-color-800">…</div>
```

If you need the pair more than once, make it a [shortcut](/guide/shortcuts#write-your-own) with a `'dark:'` key.

## Tune the dark ground

| Option                                 | Default                 | What it does                           |
| -------------------------------------- | ----------------------- | -------------------------------------- |
| `palette.darkest`                      | `0.24`                  | Brightness of `layer-0` in dark mode   |
| `palette.layerPalette.luminance.light` | `darkest + layersDepth` | Brightness of `layer-4` in dark mode   |
| `palette.layerPalette.saturate.dark`   | `0`                     | `-0.2` makes the dark ground pure grey |

## Next steps

- [Layers and Surfaces](/guide/layers)
- [Theme](/guide/theme-settings)
