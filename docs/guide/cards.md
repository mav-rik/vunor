---
description: Cards whose padding and rounding follow the size of their heading, as plain classes or as Vue components.
---

# Cards

In a Vunor card the heading decides the padding: a card with a large heading gets more room. You name the heading size, and the rest follows.

@example build/Card

| Class                                  | What it does                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| `card-h3`                              | Padding for a heading of this size. Takes every [text style](/guide/typography#the-styles) |
| `text-card-header`                     | The heading in the size of the card                                                        |
| `rounded-$card-spacing`                | Corners as large as the padding                                                            |
| `card-dense`                           | Less padding, 60% by default                                                               |
| `gap-$card-spacing`, `p-$card-spacing` | The padding of the card as a gap, for the parts inside                                     |

A card has no colour or border of its own. Add a `layer-*` or `surface-*`, and `border`.

## In Vue

@example build/CardVue

`<VuCard>` takes the size as `level`, and `rounded` and `dense` as props. `<VuCardHeader>` renders the matching element, here an `<h4>`.

For a card with a line across, take the padding off the card and give it to the parts:

```html
<VuCard level="h4" rounded no-padding class="layer-0 border">
  <VuCardInner><VuCardHeader>Storage</VuCardHeader></VuCardInner>
  <hr />
  <VuCardInner>12 of 50 GB used</VuCardInner>
</VuCard>
```

## Popups

`popup-card` is the ground for things that float: a menu, a small panel. It brings a background, border, rounding and shadow.

```html
<div class="popup-card p-$m">…</div>
```

## Change all cards

```ts
presetVunor({ cardSpacingFactor: { regular: 0.8, dense: 0.5 } })
```

You can set one of the two and leave the other as it is.

## Pitfalls

- Don't put a `p-*` class on the element with `card-h3`: both set the padding.
- `baseRadius` does not change the corners of a `rounded` card. They follow the heading. Use `rounded-base` on the card if you want the same corners as buttons.

## Next steps

- [Typography](/guide/typography)
- [Layers and Surfaces](/guide/layers)
- [Card components](/components/layout#card)
