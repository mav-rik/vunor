---
description: Vunor is a theme for UnoCSS. A few settings give you colours, text sizes, spacing and ready styles for buttons, fields and cards, in light and dark.
---

# What Is Vunor

Vunor is a theme for [UnoCSS](https://unocss.dev), the engine that makes CSS from the class names in your files. You choose a few colours, a spacing and a rounding. Vunor works out the rest: the shades of each colour, the text sizes, the gaps, and the look of buttons, fields, cards and popups, in light and in dark mode.

You use it by writing classes:

@example theme/ScopeInherit

`scope-error` says what this part of the page is about. The button and the text take their red from it. `layer-0` is the background, and it is dark in dark mode without another class. [The Main Idea](/guide/the-main-idea) explains why this is useful.

## What you get

- **A palette.** Seven colour roles, each with ten shades and five quiet background tones: [Colours](/guide/colors).
- **Sizes that fit together.** Text styles, gaps and rounding that come from a few numbers: [Typography](/guide/typography) and [Spacing](/guide/spacing).
- **Ready styles.** Five looks for [buttons](/guide/buttons), three for [fields](/guide/forms), and [cards](/guide/cards) whose padding follows their heading.
- **One place to change them.** The colours and sizes are settings of the [theme](/guide/theme-settings). Each ready style has a name, and you [add your own classes](/guide/custom-styles) to it.
- **Vue components**, if you use Vue: inputs, selects, dialogs, tabs, a date picker and more, all in the same theme: [Components](/components/).

## Two packages

| Package      | What it is                                                              | You need it                            |
| ------------ | ----------------------------------------------------------------------- | -------------------------------------- |
| `vunor`      | The theme: a preset and named styles for UnoCSS                         | always                                 |
| `@vunor/vue` | Vue 3 components in this theme, built on [Reka UI](https://reka-ui.com) | with Vue, if you want ready components |

The theme does not depend on Vue. It works in React, Svelte and plain HTML: [Without Vue](/guide/without-vue).

## What it is not

- It is not a CSS engine. UnoCSS finds the classes and writes the CSS, and all its own utilities, such as `flex` or `max-w-20em`, work next to Vunor's.
- It has no switch for dark mode. Your app sets the `dark` class, and Vunor's classes follow it: [Dark Mode](/guide/dark-mode).
- It has no components for frameworks other than Vue.

## Next steps

- [The Main Idea](/guide/the-main-idea) shows what you gain, with examples.
- [Why Vunor](/guide/why-vunor) says when it fits and when it does not.
- [Quick Start](/guide/quick-start) builds a first page with the theme alone.
- [Quick Start with Vue](/guide/quick-start-vue) starts with the components.
