---
description: The app layout, cards, icons and small helpers of Vunor, with all their props.
outline: 2
---

# Layout and Helpers

The frame of an app, and small helpers.

## AppLayout

The frame of a whole app: a header, a panel on each side and the content. It takes the height of the window, so it has no live example here.

@code components/AppLayout

The left panel shows from 1024 px, the right one from 1280 px. On smaller screens they are hidden: give your header a button that opens the navigation in another way. A footer goes into the content; there is no slot for it.

@props AppLayout

## Card

A box whose padding follows its heading. See [Cards](/guide/cards) for the idea and live examples. `<VuCardHeader>` is the heading, and `<VuCardInner>` a section with the padding of the card.

@props Card

@props CardHeader

## Icon

Shows an icon by its class. See [Icons](/guide/icons).

@example components/Icon

@props Icon

## OverflowContainer

A row that shows as many entries as fit. The slot `overflow` gets the number of the others, and the entries themselves.

@example components/Overflow

@props OverflowContainer

## DelayedSwitch

Passes a `true` or `false` on after a moment, for example to keep something on the page until its closing animation is over.

@example components/DelayedSwitch

@props DelayedSwitch

## DevTools

`<VuDevTools />` opens a panel with sliders for the palette, in the dev server of Vite only. See [Theme Settings](/guide/theme-settings#try-a-palette-in-the-running-app).

## Next steps

- [Cards](/guide/cards)
- [Components](/components/)
