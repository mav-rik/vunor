---
description: The words the Vunor docs use. Scope, shade, layer, surface, c8, i8, fingertip and shortcut, each in a few sentences.
---

# Core Concepts

Eight words appear on almost every page of these docs.

## Scope

A scope is the colour of a part of the page: `scope-primary`, `scope-secondary`, `scope-good`, `scope-warn`, `scope-error`, `scope-neutral` or `scope-grey`. The class paints nothing itself. Everything inside the element takes its colour from it, and an inner scope wins over an outer one. Without a scope, a part is neutral.

More: [Colours](/guide/colors)

## Shade

Each colour has ten shades, from 50 (almost white) to 900 (almost black). `bg-scope-color-500` paints shade 500 of the current scope. `bg-primary-500` always paints the main colour.

More: [Colours](/guide/colors#shades)

## Layer

A layer is a quiet background with fitting text, icon and border colours. `layer-0` is the page, `layer-1` to `layer-4` lie one step deeper each. In dark mode the same classes give dark backgrounds.

More: [Layers and Surfaces](/guide/layers)

## Surface

A surface is a coloured block: `surface-100` is pale, `surface-900` is strong. It sets background, text and border together, for light and dark mode.

More: [Layers and Surfaces](/guide/layers#surfaces)

## c8

"Clickable": the five looks of something you click. `c8-filled`, `c8-outlined`, `c8-light`, `c8-flat` and `c8-chrome` set the colours for rest, hover, press, focus and disabled. The class `btn` adds the shape of a button.

More: [Buttons](/guide/buttons)

## i8

"Inputable": the looks of something you type in. `i8-bare` styles a plain `<input>`. `flat`, `filled` and `round` are the looks of the Vue fields.

More: [Forms](/guide/forms)

## Fingertip

The height of a control: buttons and fields are one fingertip high, 3em by default. `fingertip-s` on an element makes the controls inside it smaller.

More: [Spacing](/guide/spacing#control-height)

## Shortcut

A shortcut is a class name that stands for several others. That is a feature of UnoCSS, and all ready styles of Vunor are shortcuts: `btn`, `c8-filled`, `popup-card`. You can add classes to them or replace them.

More: [Custom Styles](/guide/custom-styles)

## How they work together

@example theme/ScopeInherit

The scope says _error_. The layer paints the ground, the buttons take their colours from the scope, and all of it has a dark version.
