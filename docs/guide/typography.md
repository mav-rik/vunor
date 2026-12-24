---
description: The fourteen text styles of Vunor, gaps measured from the letters instead of the line, and how to change sizes, weights and fonts.
---

# Typography

A text style sets size, weight, line height and letter spacing in one class.

@example theme/TextStyles

Sizes are in `em`: they follow the text size of the element around them. Set the text size of the app once, on `body`, and all styles grow or shrink with it.

## The styles

| Class             | Size   | Weight | Bold |
| ----------------- | ------ | ------ | ---- |
| `text-h1`         | 5.39em | 400    | 700  |
| `text-h2`         | 3.33em | 400    | 700  |
| `text-h3`         | 2.62em | 400    | 700  |
| `text-h4`         | 1.62em | 400    | 600  |
| `text-h5`         | 1.27em | 400    | 600  |
| `text-h6`         | 1.13em | 600    | 700  |
| `text-subheading` | 0.91em | 400    | 600  |
| `text-body-l`     | 1.27em | 400    | 600  |
| `text-body`       | 1em    | 400    | 600  |
| `text-body-s`     | 0.79em | 400    | 600  |
| `text-callout`    | 0.89em | 400    | 600  |
| `text-label`      | 0.89em | 500    | 700  |
| `text-caption`    | 0.79em | 400    | 600  |
| `text-overline`   | 0.79em | 400    | 600  |

`font-$bold` gives the bold weight that belongs to the style. The plain elements `body` and `h1` to `h6` get their styles without a class; `baseStyles: false` turns that off.

## Gaps measured from the letters {#margins}

A line of text is higher than its letters. A plain margin adds to that empty space, so the gap below a large heading looks bigger than you asked for. `text-mt-*`, `text-mb-*` and `text-my-*` take the empty space away:

@example theme/TextMargins

Use them between texts, together with a text style on the same element. `text-mt-0` and `text-mb-0` bring the first and last line close to the edge.

## Change a style

```ts
presetVunor({
  typography: {
    h1: { size: 4, weight: 300 },
    body: { height: 1.75 },
    label: { css: { 'text-transform': 'uppercase' } },
  },
})
```

| Key                    | What it sets                           |
| ---------------------- | -------------------------------------- |
| `size`                 | Size in em                             |
| `weight`, `boldWeight` | Font weights                           |
| `height`               | Line height, as a multiple of the size |
| `spacing`              | Letter spacing in em                   |
| `font`                 | Font family of this style              |
| `css`                  | Any other CSS properties               |

## Fit the gaps to your font

`text-mt-*` and `text-mb-*` need to know how high the letters of your font are. For Inter:

```ts
presetVunor({
  actualFontHeightFactor: 0.76,
  actualFontHeightTopBottomRatio: 0.5,
})
```

Without this, Vunor assumes letters as high as the font size.

## Pitfalls

- Vunor does not load a font. Set `font-family` in your CSS, or `font` for single styles.
- Don't set `text-[20px]` next to a text style on one element. Change the style instead.

## Next steps

- [Spacing](/guide/spacing)
- [Cards](/guide/cards)
