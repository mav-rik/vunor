---
description: What Vunor gives you compared with utility classes alone and with a ready component library, and when to choose something else.
---

# Why Vunor

An app needs many small decisions: which blue for a hovered button, which grey for a border in dark mode, how much space below a heading. Made one by one, they drift apart. Vunor makes them from a few settings, so that they stay together when you change one. [The Main Idea](/guide/the-main-idea) shows how.

## Compared with other ways

|                                           | You get                                                        | You give up                                             |
| ----------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| **Utility classes alone**                 | Full freedom                                                   | You keep colours, states and dark mode in order by hand |
| **A component library with its own look** | A finished design                                              | Making it look like yours is work against the library   |
| **Vunor**                                 | A coherent look from your own settings, and names to change it | You learn some class names, and you work with UnoCSS    |

## When it fits

- Your app has a light and a dark mode, or will have one.
- Several apps, or several customers, need the same pages in different colours.
- You want your own look, but not design every state of every button.

## When to choose something else

- **You don't use UnoCSS and don't want to.** Vunor is a preset for it and does not run without it.
- **You must match a finished design to the pixel,** with its own list of colours. Vunor computes shades from your colours. You can shape them, but there is no setting for each single one.
- **You need components for React or Svelte.** The theme works there, the components are for Vue.
- **You need a data grid, charts or a rich text editor.** Vunor has none of them.

## Next steps

- [Quick Start](/guide/quick-start)
- [Core Concepts](/guide/core-concepts)
