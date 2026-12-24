# Components — Vunor

Non-form components of `@vunor/vue`: layout, action, feedback, utility. The app needs `@vunor/vue` and `presetVunorVue()`: see [setup.md](setup.md). For form components see [forms.md](forms.md). For card-specific guidance see [cards.md](cards.md). All components use the `Vu` prefix in templates.

## Conventions

- All interactive components wrap **Reka UI** primitives — full keyboard navigation and ARIA out of the box.
- Polymorphic via `as` / `asChild` props (Reka UI `<Primitive>`).
- Auto-imported when `VunorVueResolver` (Vite) or the `@vunor/vue/nuxt` module is configured. Manual import: `import VuButton from '@vunor/vue/Button'`.
- Styling is done through CSS classes. To restyle, override the underlying shortcut via `vunorShortcuts(overrides)` — see [shortcuts.md](shortcuts.md).
- State uses `aria-disabled`, `aria-pressed`, `aria-selected`, `data-state="checked|unchecked|indeterminate"`, `data-active`, `data-highlighted`, **not** the HTML `disabled` attribute or `:checked` pseudo-class. Selectors and overrides must use the data/aria attributes.

## Layout

### `<VuAppLayout>`

App shell with header, left/right side panels and main content. Sets `--app-max-w`, `--app-header-h`, `--app-footer-h`, `--app-left-w`, `--app-right-w`.

| Prop | Default | Effect |
|------|---------|--------|
| `maxW` | `'90rem'` | Max width of the inner content rails |
| `header` / `left` / `right` | `false` | Give the region its height / width (`header` also mounts it) |
| `headerH` | `'3rem'` | Header height |
| `leftW` / `rightW` | `'14rem'` | Side panel widths |
| `headerClass` / `leftClass` / `rightClass` / `mainClass` | — | Class on each region wrapper |
| `scrollTopOnChangeView` | `false` | Auto-scroll main to top when its child swaps |

Slots: `header`, `left`, `right`, `default` (main content). There is no `footer` slot: do not set the `footer` prop, put a footer inside the main content.

```html
<VuAppLayout header left>
  <template #header>…</template>
  <template #left>
    <VuMenu :items="navItems" v-model="route" />
  </template>
  <RouterView />
</VuAppLayout>
```

### `<VuCard>`, `<VuCardHeader>`, `<VuCardInner>`

See [cards.md](cards.md) for full reference.

### `<VuDialog>`

Modal dialog built on Reka UI Dialog. Portals to `<body>`.

| Prop | Default | Effect |
|------|---------|--------|
| `open` | — | v-model for open state |
| `defaultOpen` | `false` | Initial open state |
| `modal` | `false` | Show the backdrop (`dialog-overlay`). The dialog traps focus and blocks the page either way |
| `title` | — | Header title |
| `level` | `'h4'` | Typography level for the title (also drives card spacing) |
| `rounded` | `false` | Apply rounded corners |
| `closeButton` | `false` | Show the X button (in the header) |
| `footerButtons` | — | `Array<string \| { label, icon?, class?, closeDialog? }>`. The strings `'cancel'` / `'close'` and buttons with `closeDialog` close the dialog |
| `focusFirstSelector` | `'input'` | CSS selector for initial focus |

Emits: `footer-click` (label, event), `footer-click-<label>` (event; the label lower-cased with spaces removed, e.g. `Save Draft` → `footer-click-savedraft`), `update:open`.
Slots: `header`, `title`, `default`, `footer`.
CSS classes: `dialog-overlay`, `dialog-card`, `dialog-header`, `dialog-title`, `dialog-close`, `dialog-footer`.

```html
<VuDialog v-model:open="show" title="Confirm" modal rounded close-button
          :footer-buttons="['cancel', { label: 'OK', class: 'scope-primary c8-filled' }]"
          @footer-click-ok="confirm">
  <p>Are you sure?</p>
</VuDialog>
```

### `<VuTabs>`

Reka UI Tabs with Vunor styling.

| Prop | Default | Effect |
|------|---------|--------|
| `tabs` | — | `Array<{ value, label?, icon? }>` |
| `modelValue` | — | v-model for active tab |
| `defaultValue` | — | Initial active tab |
| `activationMode` | `'automatic'` | `automatic` activates on focus, `manual` only on click |
| `orientation` | `'horizontal'` | or `'vertical'` |
| `indicator` | `false` | Show animated active indicator |
| `noContent` | `false` | Hide content panels (use externally) |
| `tabGrow` | `false` | Tabs fill available width |
| `tabClass` | `'c8-flat'` | Class for each tab trigger |
| `tabsListClass` | `'flex relative'` | Class for the list wrapper |

Slots: `default` (custom trigger renderer), one slot per `tab.value` for content.
CSS classes: `tabs-indicator`, `tab`.

```html
<VuTabs v-model="active"
        :tabs="[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]">
  <template #a>Content A</template>
  <template #b>Content B</template>
</VuTabs>
```

### `<VuPopover>`

Reka UI Popover wrapped with Vunor styling. Portals to `<body>`. Use the `default` slot for the trigger and named content slot for the popover body.

## Action

### `<VuButton>`

Button with icon, loading, link, and active/pressed/selected states.

| Prop | Type | Default | Effect |
|------|------|---------|--------|
| `label` | string | — | Text label (renders inside `.btn-label`) |
| `icon` | string | — | Icon class name (e.g. `'i-mdi-check'`) |
| `iconSide` | `'left' \| 'right'` | `'left'` | Icon position |
| `loading` | boolean | `false` | Show loading spinner, disable pointer |
| `disabled` | boolean | `false` | Disabled |
| `active` | boolean | `false` | Sets `data-active` (used by tabs/segmented) |
| `pressed` | boolean | — | Sets `aria-pressed` (toggle button); nothing when not passed |
| `selected` | boolean | — | Sets `data-selected` (styled like a selected item by `c8-*`), plus `aria-selected` when the button has a role that allows it (`option`, `tab`, `gridcell`, `row`, `columnheader`, `rowheader`, `treeitem`); nothing when not passed |
| `to` | RouteLocationRaw | — | Renders as `<router-link>`, using the `RouterLink` your app registers with `app.use(router)` (vunor does not import `vue-router`). Without a router, a string (or `{ path }`) renders `<a href>` (no client-side navigation) and warns in dev. |
| `asLink` | boolean | `false` | Render as `<a>` instead of `<button>` |

Slots: `default` (overrides label), `icon-left`, `icon-right`.
CSS classes: `btn`, `btn-round`, `btn-square`, `btn-icon`, `btn-label`. **All are public-composable** — use them on plain `<button>`/`<a>` elements when you don't need the full `<VuButton>` component.

`<VuButton>` does **not** prescribe a c8 variant — pair it with `c8-filled`/`c8-flat`/`c8-outlined`/`c8-light`/`c8-chrome` and a `scope-*`.

```html
<VuButton class="scope-primary c8-filled" label="Save" icon="i-mdi-check" />
<VuButton class="c8-flat" label="Cancel" />
<VuButton class="c8-chrome" label="Cancel" />          <!-- neutral chrome action, stays neutral in any scope -->
<VuButton class="scope-error c8-outlined btn-square btn-round" icon="i-mdi-close" />  <!-- icon-only round -->
<VuButton class="c8-flat" label="Profile" :to="{ name: 'profile' }" />                <!-- router link -->
<VuButton class="scope-primary c8-filled" label="Saving" :loading="busy" />
```

### `<VuMenu>`

Searchable menu / command palette built on Reka UI Combobox. Always-open when used as a sidebar; use inside `<VuPopover>` for command-palette behavior.

| Prop | Type | Effect |
|------|------|--------|
| `items` | `Array<string \| TItem>` | Menu items; `TItem = { label, value, icon?, group? }` |
| `emptyText` | string | Text when no items match |
| `modelValue` | any | v-model for selected value |

Slots: `empty`.

```html
<VuMenu v-model="route" :items="[
  { label: 'Home',     value: '/',     icon: 'i-mdi-home',  group: 'Main' },
  { label: 'Profile',  value: '/me',   icon: 'i-mdi-account', group: 'Main' },
  { label: 'Settings', value: '/cfg',  icon: 'i-mdi-cog',   group: 'Other' },
]" />
```

### `<VuMenuItem>`

Single menu row used internally by `<VuMenu>`. Reuse it when building custom menus that need consistent visuals.

The underlying `menu-item` (and `menu-root`) shortcuts are **public-composable** — apply them to any reka-ui menu-shaped element (e.g. `<MenuItem>`, `<ListboxItem>`, plain `<button>` in a popover) without going through `<VuMenuItem>`.

### `<VuPagination>`

Page navigation. `v-model` is the current page, `total` the number of items, `items-per-page` defaults to 10; `show-arrows`, `show-edges` and `sibling-count` change what is shown. Uses `c8-flat` for page links.

```html
<VuPagination v-model="page" :total="240" :items-per-page="20" show-arrows />
```

## Feedback

### `<VuAppToasts>`

Reka UI Toast viewport. Place once at the app root (typically inside `<VuAppLayout>`).

```html
<VuAppLayout header>
  …
  <VuAppToasts />
</VuAppLayout>
```

Create toasts from anywhere with `useAppToasts()`:

```ts
import { useAppToasts } from '@vunor/vue'

const { create } = useAppToasts()
const close = create({ title: 'Saved', message: 'Your changes are saved.', duration: 5000 })
```

`create` returns a function that closes the toast. Optional: `icon`, `class`, and `actions: [{ text, action }]`, which replaces the default "Dismiss" button.

### `<VuProgressBar>`

Progress indicator. Pass `model-value` from 0 to `max` (default `100`). The component has no height of its own: set one (`h-$xs`), or the bar is not visible. Class `progress-bar` is the bar; the wrapper (`progress-track`) takes layout classes.

```html
<VuProgressBar :model-value="percent" class="w-full h-$xs" />
```

### `<VuLoadingIndicator>`

Spinner. Used inside `<VuButton loading>` automatically. CSS classes: `loading-indicator`, `loading-indicator-ring`.

```html
<VuLoadingIndicator />
```

### `<VuInnerLoading>`

Overlay spinner that absolutely positions inside a `relative` ancestor. Use to indicate loading on cards / sections.

```html
<VuCard level="h3" class="relative" rounded>
  …
  <VuInnerLoading v-if="busy" />
</VuCard>
```

## Utility

### `<VuIcon>`

Renders a UnoCSS icon class.

| Prop | Type | Effect |
|------|------|--------|
| `name` | string | Icon class name (e.g. `'i-mdi-check'`, `'i-lucide-arrow-right'`) |

Includes `icon-color icon-size` automatically. Tweak size with `class="icon-size-[1.5em]"` or by setting `--icon-size` on an ancestor.

```html
<VuIcon name="i-mdi-check" />
<VuIcon name="i-lucide-arrow-right" class="icon-size-[1.25em]" />
```

### `<VuLabel>`

Form label component. Used internally by `<VuInput>` for stack-label mode; reuse it for standalone labels.

### `<VuOverflowContainer>`

Row that shows as many of its `items` as fit. Slots: `default` (`{ item }`, one visible item) and `overflow` (`{ count, items }`, the hidden rest). Useful for toolbars and chip lists.

```html
<VuOverflowContainer :items="tags">
  <template #default="{ item }"><span class="px-$s">{{ item }}</span></template>
  <template #overflow="{ count }">+{{ count }}</template>
</VuOverflowContainer>
```

### `<VuCalendar>`

Standalone calendar grid (Reka UI Calendar). Used internally by `<VuDatePicker>`. Use directly when you need an inline calendar without the input field.

CSS classes: `calendar-root`, `calendar-header`, `calendar-month-grid`, `calendar-grid-row`, `calendar-cell`.

### `<VuDevTools>`

Floating panel to try palette settings (seed colors, saturation, vividness, flatness, layersDepth, lightest/darkest) on the running page. It reads the preset's palette from the Vite dev server's stylesheet, so it renders nothing in a production build. It does not export a config: copy the values you like into `presetVunor({ palette })`.

### `<VuDelayedSwitch>`

Passes `value` (boolean) to its default slot as `on`, delayed by `delayOn` (default `0` ms) and `delayOff` (default `200` ms). Use it to keep a `v-if` dialog mounted until its closing animation ends:

```html
<VuDelayedSwitch :value="show" v-slot="{ on }">
  <VuDialog v-if="on" v-model:open="show" title="Details" modal>…</VuDialog>
</VuDelayedSwitch>
```

## Common patterns

### Page shell with toasts

```html
<VuAppLayout header left>
  <template #header>
    <h1 class="text-h5">My App</h1>
    <div class="flex gap-$xs">
      <VuButton class="c8-flat" icon="i-mdi-bell" />
      <VuButton class="scope-primary c8-filled" label="New" icon="i-mdi-plus" />
    </div>
  </template>
  <template #left>
    <VuMenu v-model="route" :items="nav" />
  </template>
  <RouterView />
  <VuAppToasts />
</VuAppLayout>
```

### Confirm dialog with footer buttons

```html
<VuDialog v-model:open="show" title="Delete item?" modal rounded
          :footer-buttons="[
            'cancel',
            { label: 'Delete', class: 'scope-error c8-filled' },
          ]"
          @footer-click-delete="onDelete">
  <p class="text-mb-0">This action cannot be undone.</p>
</VuDialog>
```

### Tab strip filling its container

```html
<VuTabs v-model="filter" tab-grow
        :tabs="[
          { value: 'all',    label: 'All' },
          { value: 'active', label: 'Active' },
          { value: 'done',   label: 'Done' },
        ]" />
```

## Gotchas

- Reka UI uses ARIA + data attributes for state, not the HTML attributes you might reach for. Use `[aria-disabled="true"]`, `[data-state="checked"]`, `[data-active]` in custom selectors.
- Dialog/Popover/Select popups portal to `<body>`. They inherit the `:root` scope (preflight installs `scope-neutral`). To paint them with a different palette, set the popup's `popupClass` / class to include `scope-…`.
- A disabled or loading `<VuButton>` link (`to`, `as-link`) drops its `href` and renders `role="link" aria-disabled="true" tabindex="0"`: it stays focusable but cannot be followed.
- Slot props and styling that reflect a popup's state (`isOpen`, `open`, `openPopup()`, `data-active`) follow the Reka root also when you only pass `default-open` (or `default-value`).
- `<VuButton>` with `to` renders as a router link. The element is `<a>`, not `<button>`; the active link gets `data-selected="true"` and, when exactly active, `aria-current="page"`.
- State attributes vunor computes (`data-active`, `aria-pressed`, `data-selected`, `aria-selected`, `aria-current`, `data-has-value`, `data-error`, …) never replace the same attribute you pass, or one a Reka as-child parent injects (`<Toggle as-child><VuButton/></Toggle>`, `<TabsTrigger as-child>`): yours wins, and a state with no value renders nothing.
- Attributes you put on a component (`class`, `style`, `@click`, `aria-*`, `data-*`, `id`) land on its root element. Components whose Reka root renders no element forward them instead: `<VuDialog>` to the dialog card, `<VuPopover>` to the trigger, `<VuSelect>` / `<VuSelectBase>` / `<VuDatePickerBase>` to the input/trigger shell, `<VuAppToasts>` to the toast viewport. Exceptions for `id`: on `<VuCheckbox>` it goes to the checkbox control (for `<label for>`); on `<VuDatePicker>` / `<VuDatePickerBase>` it is Reka's `id` (the date field); a popover trigger (`<VuPopover>`, multiple `<VuCombobox groupItem>`) keeps Reka's own id, which links it to the popup.
- Props and events of the wrapped Reka component pass through: `<VuSelect name="country" multiple dir="rtl" v-model:open>` reaches `SelectRoot` (so `name` submits with the form), `<VuPopover v-model:open modal default-open>` reaches `PopoverRoot`, `<VuCombobox name by open-on-focus @highlight>` reaches `ComboboxRoot`, `@update:placeholder` works on `<VuCalendar>` / `<VuDatePicker>`. Popups: `<VuPopover>` forwards every `PopoverContent` prop and event (collision handling `avoidCollisions` / `sideFlip` / `alignFlip` / `hideShiftedArrow` defaults to `false`; pass it to opt in); the `<VuSelect>`, `<VuCombobox>` and date picker popups are configured only through vunor's popup props (`popupPosition`, `side`, `sideOffset`, `sticky`, `updatePositionStrategy`, `popupClass`, plus `align` on `<VuCombobox>`); other Reka content props are not exposed; `<VuAppToasts hotkey>` reaches the toast viewport. Deliberate exceptions: `as` / `asChild` where vunor renders the element itself; `placeholder` on `<VuDatePicker>` is the input text (use `default-placeholder` for the shown month); `<VuDialog modal>` only styles the overlay (the dialog is always modal); `<VuMenu>` is always open.
- `@click` on `<VuInput>`, `<VuSelect>`, `<VuCombobox>` and `<VuDatePicker>` is the component's own `click` event: it fires when the field is clicked, in every mode (also `groupItem`).
- `<VuAppToasts>` must be mounted exactly once and outside conditional renders — Reka UI manages portal singleton state.
- `<VuInnerLoading>` uses `absolute` positioning; the parent must be `relative` (or have an explicit stacking context) for it to overlay correctly.
- `<VuMenu>` is built on `ComboboxRoot` and renders its own `[role="listbox"]`. When writing tests, scope sidebar selectors to `nav` / `aside` to avoid matching popups elsewhere.
