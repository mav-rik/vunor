---
description: Colour a part of a page with a scope, use shades and accent text, and change the seven colours of the Vunor palette.
---

# Colours

Vunor has seven colour roles. You put a role on an element with a `scope-*` class, and everything inside takes its colours from it.

@example theme/Scopes

All four use the same class, `surface-100`. Only the scope differs.

| Role        | Default   | Use it for                                               |
| ----------- | --------- | -------------------------------------------------------- |
| `primary`   | `#004eaf` | The main colour: the first button, the active tab, links |
| `secondary` | `#edd812` | A second accent                                          |
| `good`      | `#7bc76a` | Success                                                  |
| `warn`      | `#ef9421` | Warnings                                                 |
| `error`     | `#bf5a5f` | Errors, and buttons that delete                          |
| `neutral`   | `#5da0c5` | The page itself: this is the scope when you set none     |
| `grey`      | `#858892` | Borders and disabled things                              |

## Scopes reach inwards

@example theme/ScopeInherit

A scope inside another one wins. Popups and dialogs open directly in `<body>`, so they don't see a scope on your app's root element: put a scope for the whole app on `<body>` or `<html>`.

## Shades {#shades}

Each colour has ten shades: 50, 100, 200 and so on up to 900. A shade of one colour looks about as bright as the same shade of another.

@example theme/Accents

| Class                | What it paints                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `bg-scope-color-200` | Shade 200 of the current scope. Also with `text-`, `border-`, `outline-`, `fill-` and `stroke-` |
| `text-current-hl`    | Accent text: shade 700, in dark mode shade 300                                                  |
| `border-current-hl`  | Accent border: shade 500. Also `bg-current-hl`                                                  |
| `bg-primary-500`     | This colour, whatever the scope                                                                 |

Prefer the first three. A part of the page that names no colour of its own can be reused in any scope.

For text, use `text-current-hl`. With the default colours its contrast on every layer is at least 4.9 : 1. Shade 500 is too light for text on white.

## Change the colours

```ts
presetVunor({
  palette: {
    colors: {
      primary: '#c2185b',
      neutral: '#b57fa0',
    },
  },
})
```

You give one colour for a role and Vunor computes the shades. Roles you leave out keep their default. `neutral` colours the page backgrounds, very lightly.

Your colour is the starting point. The shades have fixed steps of brightness, so your exact colour may lie between two of them. To have it as a class of its own, `bg-primary` without a number, set `preserveInputColor`:

```ts
primary: { color: '#c2185b', preserveInputColor: true }
```

The palette section of the [home page](/#try) shows all shades of your colours, and the contrast of white text on them.

## Pitfalls

- `scope-primary` alone paints nothing. Add a class that does: `layer-0`, `surface-100`, `c8-filled`.
- `scope-primary-500` does not exist. A scope is a whole colour, not a shade.
- Very light or strongly saturated colours can bring white text on `c8-filled` below 4.5 : 1. Check yours on the home page.

## Next steps

- [Layers and Surfaces](/guide/layers)
- [Dark Mode](/guide/dark-mode)
- [All palette options](/reference/options#palette)
