# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Vunor is a design system in two npm packages:

- `vunor`: the UnoCSS theme. A preset (`presetVunor`), typed shortcut objects and a palette engine. Framework-neutral: its only peer is `unocss`, and nothing in it may import Vue, Reka UI or `@vunor/vue`.
- `@vunor/vue`: Vue 3 components, composables, a Vite resolver, a Nuxt module and `presetVunorVue`. It has `vunor` as a peer.

## Repository Structure

pnpm workspace:

- `packages/vunor/`: the theme. `src/theme.ts` and `src/palette.ts` are the entries. All shortcuts live here, those of the components too (`src/theme/shortcuts/components/`)
- `packages/vue/`: the components (`src/components/`), the preview app (`src/App.vue`, `src/previews/`) and the e2e tests (`e2e/`)
- `explorations/test-imports/`: a small app that uses both packages as a consumer would; `pnpm -r build` builds it
- `skills/vunor/`: the agent skill for both packages

## Commands

**`packages/vue` needs a built `vunor`.** Its dev server, tests, type-check and build import `vunor/theme` and `vunor/palette` from `packages/vunor/dist`. Run `pnpm -F vunor build` after a fresh clone and after each theme change (`pnpm test` in `packages/vue` does it itself).

From the repository root:

```bash
pnpm dev      # Build vunor, then watch it and start the component preview app (packages/vue)
pnpm build    # Build all packages, vunor first
pnpm test     # Run the tests of all packages
```

In either package:

```bash
pnpm build        # Build to dist/, then run test:dist
pnpm type-check   # vunor: tsc, vue: vue-tsc --build --force
pnpm test:dist    # Check the built package in dist/
pnpm lint         # oxlint
pnpm fmt          # oxfmt (format all files)
pnpm fmt:check    # oxfmt --check
```

Tests: `pnpm test` runs vitest in `packages/vunor`, and vitest **and** playwright in `packages/vue`. To run the unit tests alone:

```bash
pnpm exec vitest run                                       # All unit tests of the package
pnpm exec vitest run src/theme/utils/shortcut-obj.spec.ts  # A single file (packages/vunor)
pnpm exec vitest                                           # Watch mode
```

In `packages/vue`, run `pnpm extract-classes` once before vitest: `src/preset.spec.ts` needs the generated class map (see below).

Release, from the root. Both packages always get the same version:

```bash
pnpm release          # patch: test → version bump → sync → build → release commit + tag → git push --follow-tags → publish
pnpm release:minor    # the same with a minor bump
```

The packages are published with `pnpm publish`: npm would leave the `workspace:` range of `@vunor/vue`'s `vunor` peer in the published package.

## Architecture

### Styling: UnoCSS Only

All visual styling uses UnoCSS class strings — no CSS files or scoped styles. Component appearance is defined through UnoCSS shortcuts, rules, and CSS custom properties.

### Shortcut Object Pattern

Component styles use `defineShortcuts()` which creates structured nested objects instead of flat strings:

```typescript
defineShortcuts({
  'btn': {
    '': 'h-fingertip flex items-center',   // base
    'hover:': 'bg-current/05',              // variant prefix
    'dark:': 'text-white',
    '[&.btn-round]:': 'rounded-full',       // selector modifier
  }
})
```

`toUnoShortcut()` flattens these to UnoCSS strings. `mergeVunorShortcuts()` merges arrays with priority (later wins). Defined in `packages/vunor/src/theme/utils/`.

### Color Scope System

Custom UnoCSS rules enable color scoping without hardcoded values:
- `scope-primary` — sets `--scope-color-*` CSS vars to a palette
- `current-bg-primary-500` — sets `--current-bg` to a specific color
- `bg-current` / `text-current` / `icon-current` — applies current-scoped colors
- `layer-0` through `layer-4` — full light/dark background+text+icon layers

Semantic palette colors: `primary`, `secondary`, `good`, `warn`, `error`, `grey`, `neutral`.

### Component Class Map

UnoCSS does not scan compiled components in `node_modules`, so `@vunor/vue` ships a map from each component to its classes:

- `packages/vue/scripts/extract-component-classes.ts` (`pnpm extract-classes`, part of `build` and `test`) writes it to `packages/vue/src/generated/component-classes.ts`. The file is git-ignored: do not edit it.
- It runs `presetVunor()` with `vunorShortcuts()` over the `.vue` files of each component and the components it uses.
- `presetVunorVue()` (`packages/vue/src/preset.ts`) is a UnoCSS preset with one extractor: a `<VuName` tag or a `'@vunor/vue/Name'` import adds the classes of that component. Consumers must add it next to `presetVunor()`.

### Provide/Inject (PI) Pattern

Typed parent-child communication via `useProvideInject` helper (`packages/vue/src/components/utils/provide-inject.ts`):

```typescript
// Parent: useInputPi().provide()
// Child:  useInputPi().inject(...)
```

Each component folder with a `pi.ts` file defines its own PI composable.

### Component Conventions

- All components use `Vu` prefix in templates: `<VuButton>`, `<VuInput>`, `<VuCard>`
- Source files omit prefix: `Button.vue`, `Input.vue`
- `VunorVueResolver` (from `@vunor/vue/vite`) maps `VuButton` → the default export of `@vunor/vue/Button`
- Nuxt module (`@vunor/vue/nuxt`) auto-registers all `Vu*` components
- Reka UI `<Primitive>` is used as the polymorphic base element in components

### Typography & Sizing

- Typography uses golden ratio scale (`k = 1.618`). Type names are UnoCSS utilities: `text-h1`, `text-body`, `text-label`
- Touch targets controlled via `--v-fingertip` CSS variable: `fingertip-xs` through `fingertip-xl`
- `card-<typography>` sets `--card-spacing` based on heading size for harmonious padding

### Package Exports

`vunor` (no root export):
- `vunor/theme` — UnoCSS preset, shortcuts, variant keys, option types
- `vunor/palette` — `generatePalette`, `colorToRgbWithOpacity`, `MIN_LIGHT_END`. Browser-safe: nothing in it may import `unocss` at runtime. `VuDevTools` uses it

`@vunor/vue`:
- `@vunor/vue` — `useAppToasts`, PI composables, input composables
- `@vunor/vue/{Name}` — one entry per component
- `@vunor/vue/preset` — `presetVunorVue`, `componentClasses`, `getComponentClasses`
- `@vunor/vue/utils` — `mergeCssClasses`, `useProvideInject`
- `@vunor/vue/vite` — `VunorVueResolver`
- `@vunor/vue/nuxt` — Nuxt module

`pnpm gen-exports` (part of `build`) adds an export for each new `.vue` file under `src/components/`. For a new export that is not a component, also add it to `knownTsExports` in `rolldown.config.ts`, `scripts/extract-component-classes.ts` and `scripts/emit-vue-dts.js`.

## E2E Testing (Playwright)

E2E tests live in `packages/vue/e2e/` and run against the dev preview app. Run them from `packages/vue/`, with `vunor` built.

```bash
pnpm test:e2e                              # Run all e2e tests
pnpm exec playwright test e2e/input.spec.ts  # Run a single file
pnpm exec playwright test --ui              # Interactive debug mode
```

Config: `packages/vue/playwright.config.ts` — Chromium only, auto-starts dev server on port 5179.

### Dev App Navigation

The preview app (`packages/vue/src/App.vue`) has **no URL routes**. Views are switched by clicking sidebar menu items (a `VuMenu` backed by Reka UI `ComboboxRoot`). The `navigateTo()` helper in `e2e/utils.ts` handles this:

```ts
await navigateTo(page, 'Inputs') // clicks the sidebar menu item
```

### Reka UI Gotchas for Selectors

1. **Sidebar is always-open ComboboxRoot** — it renders its own `[role="listbox"]` with `[role="option"]` items. Never use unscoped `page.getByRole('option')` or `page.locator('[role="listbox"]')` — they'll match sidebar elements too. Scope to `main` for triggers: `page.locator('main [role="combobox"]')`.

2. **Select popups portal to body** — Reka UI `SelectPortal` teleports the dropdown to `<body>`. Use `page.locator('.select-content')` to target the popup (this CSS class is applied directly to `SelectContent`).

3. **Hidden native `<select>` elements** — Reka UI renders invisible native `<select>/<option>` for form submission alongside custom UI. `getByRole('option')` and `[role="option"]` match BOTH native and custom options. Always scope popup options to `div[role="option"]` within the popup container:
   ```ts
   const popup = page.locator('.select-content')
   popup.locator('div[role="option"]', { hasText: 'Apple' })
   ```

4. **ARIA attributes, not HTML attributes** — Reka UI uses `aria-disabled="true"` (not `disabled`), `aria-required="true"` (not `required`), and `data-state="checked"|"unchecked"|"indeterminate"` for state.

5. **Port collisions** — The dev server defaults to port 5173 which may conflict with other Vite apps. Playwright config uses port 5179 with `reuseExistingServer: !process.env.CI`.

### Component CSS Classes for Selectors

- **Input**: `.i8` (wrapper), `input.i8-input` / `textarea.i8-textarea`, `label.i8-label`, `[aria-disabled="true"]`, `[data-has-value]`
- **Checkbox**: `label.checkbox-root`, `button.checkbox`, `.checkbox-indicator`, `[data-state="checked"|"unchecked"|"indeterminate"]`
- **RadioGroup**: `.rb-root`, `button.rb-item`, `label.rb-item-label`, `.rb-item-indicator`, `[data-state]`, `[data-disabled]`
- **Select**: `[role="combobox"]` (trigger), `.select-content` (popup), `.select-item` (items)

## Code Style

- Formatter: oxfmt (`.oxfmtrc.json`) — no semicolons, single quotes, trailing commas (es5), 100 char width, import sorting
- Linter: oxlint (`.oxlintrc.json`) with `import`, `typescript`, `unicorn`, `promise` plugins
