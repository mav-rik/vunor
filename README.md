# Vunor

A UnoCSS design system in two packages:

| Package                       | What it is                                                                                                                      | Needs                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| [`vunor`](packages/vunor/)    | The theme: a UnoCSS preset with a perceptual color palette, golden-ratio typography and spacing, and semantic, mergeable styles | `unocss`; any framework, or none    |
| [`@vunor/vue`](packages/vue/) | 30+ Vue 3 components styled with that theme and built on Reka UI, with a Vite resolver and a Nuxt module                        | `vunor`, `vue`, `reka-ui`, `unocss` |

## Which one do I install?

- **You write your own markup or components**, in any framework: install `vunor`.

  ```bash
  pnpm add vunor unocss
  ```

- **You want ready-made Vue components** (`<VuButton>`, `<VuInput>`, `<VuDialog>`, …): install both.

  ```bash
  pnpm add @vunor/vue vunor vue unocss reka-ui
  ```

Both packages are released together with the same version number. Use the same version of each.

Set-up guides: [`vunor`](packages/vunor/README.md#quick-start), [`@vunor/vue`](packages/vue/README.md#set-up-with-vite). Release notes: [`vunor`](packages/vunor/CHANGELOG.md), [`@vunor/vue`](packages/vue/CHANGELOG.md).

## AI Agent Skill

Install the Vunor AI skill for context-aware assistance in AI coding agents (Claude Code, Cursor, Windsurf, Codex, OpenCode). It covers both packages:

```bash
npx skills add mav-rik/vunor
```

Learn more at [skills.sh](https://skills.sh).

## License

MIT
