---
description: Use any icon set with Vunor, and map the icons that the Vue components show by themselves.
---

# Icons

An icon is a class, made by the icon preset of UnoCSS. Install a set, for example Material Design Icons, and add `presetIcons()`:

```bash
npm install -D @iconify-json/mdi
```

```ts
import { defineConfig, presetIcons } from 'unocss'
import { presetVunor, vunorShortcuts } from 'vunor/theme'

export default defineConfig({
  presets: [presetVunor(), presetIcons()],
  shortcuts: [vunorShortcuts()],
})
```

```html
<span class="i-mdi-magnify"></span>
```

Find names on [icones.js.org](https://icones.js.org).

## In Vue

@example components/Icon

`<VuIcon>` takes the class as `name`. Other components have props such as `icon` and `icon-prepend` for it. The names in these docs start with `i--` because they belong to this site; yours look like `i-mdi-magnify`.

| Class             | What it does                                             |
| ----------------- | -------------------------------------------------------- |
| `icon-size-[2em]` | Size, on the icon or around it                           |
| `current-icon-hl` | The accent colour of the scope, on the icon or around it |

## Icons of the components

Some components show an icon by themselves, such as the arrow of a select. Their names start with `i--`, and the package does not contain the pictures. Map each name to an icon of your set:

| Name                                      | Where                            |
| ----------------------------------------- | -------------------------------- |
| `i--chevron-down`, `i--chevron-up`        | Select, Combobox                 |
| `i--chevron-left`, `i--chevron-right`     | Calendar, DatePicker, Pagination |
| `i--chevron-left-2`, `i--chevron-right-2` | Pagination                       |
| `i--checkmark`, `i--dash`                 | Checkbox                         |
| `i--calendar`                             | DatePicker                       |
| `i--clear`                                | Combobox                         |
| `i--close`                                | Dialog                           |
| `i--more-vert`                            | Popover without an `icon`        |
| `i--search`                               | Menu, Combobox                   |

The [Vue quick start](/guide/quick-start-vue#_2-turn-the-theme-on) has the complete mapping. List the names in `safelist` as well, as it does: UnoCSS does not see them in your files.

## Icons from your own files

```ts
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'

presetIcons({
  collections: {
    app: FileSystemIconLoader('./icons'),
  },
})
```

`icons/logo.svg` is now `i-app-logo`. This needs the package `@iconify/utils`. Use `currentColor` in the files, so that an icon takes the colour around it.

## Next steps

- [Buttons](/guide/buttons#shapes-and-icons)
- [Components](/components/)
