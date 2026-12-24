---
description: Backgrounds with depth (layer-0 to layer-4) and coloured blocks (surface-50 to surface-900) that also work in dark mode.
---

# Layers and Surfaces

A **layer** is a quiet background that shows depth. A **surface** is a coloured block. Both set background, text, icon and border colours together, for light and dark mode.

## Layers

@example theme/Layers

`layer-0` is the ground: white in light mode, almost black in dark mode. Each number lies one small step deeper. Put `layer-0` on `<body>`, and a higher one on parts that should stand out from it, or the other way round, as here in the docs.

Layers carry a hint of the scope's colour. They say nothing about `z-index`.

## Quiet text and borders

@example theme/Muted

Inside a layer you can use:

| Class                        | What it is                           |
| ---------------------------- | ------------------------------------ |
| `text-current`               | The text colour of the layer         |
| `text-current-muted`         | Less important text                  |
| `border`                     | A thin line that fits every layer    |
| `hover:border-current-hover` | A border that gets one step stronger |
| `hover:bg-current-hover`     | A background one step deeper         |

## Surfaces

@example theme/Surfaces

A surface takes its colour from the scope. Pale ones (50 to 200) suit messages, the middle ones (300 to 600) badges and counters, strong ones (700 to 900) banners. In dark mode the scale turns round: `surface-100` becomes dark with light text.

You can put small text on every surface. With the default colours its contrast is at least 4.5 : 1 in both modes, the minimum of WCAG AA. That is why the text on `surface-400` and `surface-500` is black: white is too weak on these grounds.

::: tip
On `surface-200` and stronger, use the text colour the surface brings. Accent text (`text-current-hl`) is made for layers and for the surfaces 50 and 100.
:::

`surface-0` to `surface-4` are the same as the layers.

## Your own surface

```ts
presetVunor({
  palette: {
    surfaces: {
      //       background         text     border
      brand: [
        'scope-color-700',
        'white',
        'scope-color-800', // light
        'scope-color-800',
        'white',
        'scope-color-700',
      ], // dark
    },
  },
})
```

Now `surface-brand` works in every scope. A surface needs all six classes: the build stops with a message when one is missing.

## Options

| Option                                      | Default | What it does                                                |
| ------------------------------------------- | ------- | ----------------------------------------------------------- |
| `palette.layersDepth`                       | `0.08`  | The distance from `layer-0` to `layer-4`                    |
| `palette.layerPalette.desaturate`           | `0.2`   | How much colour the layers keep: `0` is grey                |
| `palette.layerPalette.lightEnd`             | `1`     | Brightness of the light page: `1` is white, down to `0.975` |
| `layers.reverseLight`, `layers.reverseDark` | `false` | Turn the order round for one mode                           |

A warm, paper-like page:

```ts
palette: {
  colors: { neutral: '#c8a060' },
  layerPalette: { desaturate: 0.7, lightEnd: 0.985 },
}
```

## Next steps

- [Spacing](/guide/spacing)
- [Cards](/guide/cards)
- [Dark Mode](/guide/dark-mode)
