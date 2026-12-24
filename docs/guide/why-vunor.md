---
description: What Vunor does differently from plain utility classes and from ready component libraries, when it fits, and when to choose something else.
---

# Why Vunor

An app needs many small decisions: which blue for a hovered button, which grey for a border in dark mode, how much space below a heading. Made one by one, they drift apart. Vunor makes them from a few settings, so that they stay together when you change one.

## Colours that behave the same

In most palettes a yellow and a blue of the same step differ a lot in brightness, so each colour needs its own care. Vunor spaces the shades by how bright they look to the eye. Shade 600 of every role is about equally dark, and that is why one rule, "white text on shade 600", works for all of them. With the default colours it has a contrast of 4.6 : 1 or more, above the 4.5 : 1 that the accessibility standard WCAG AA asks for.

## Classes that say what they mean

With plain utilities you write the colour, and a second one for dark mode:

```html
<div class="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">Payment failed</div>
```

With Vunor you write the meaning. The shades for both modes follow:

```html
<div class="scope-error surface-100">Payment failed</div>
```

Put `scope-warn` there, and the same markup is a warning.

## Styles you can change in part

The look of a filled button has states for hover, press, focus, dark mode and disabled. In Vunor this look has a name, `c8-filled`, and you can add to one state without copying the others. See [Custom Styles](/guide/custom-styles).

## Compared with other ways

|                                           | You get                                                        | You give up                                             |
| ----------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| **Utility classes alone**                 | Full freedom                                                   | You keep colours, states and dark mode in order by hand |
| **A component library with its own look** | A finished design                                              | Making it look like yours is work against the library   |
| **Vunor**                                 | A coherent look from your own settings, and names to change it | You learn some class names, and you work with UnoCSS    |

## When to choose something else

- **You don't use UnoCSS and don't want to.** Vunor is a preset for it and does not run without it.
- **You must match a finished design to the pixel,** with its own list of colours. Vunor computes shades from your colours. You can shape them, but there is no setting for each single one.
- **You need components for React or Svelte.** The theme works there, the components are for Vue.
- **You need a data grid, charts or a rich text editor.** Vunor has none of them.

## Next steps

- [Quick Start](/guide/quick-start)
- [Core Concepts](/guide/core-concepts)
