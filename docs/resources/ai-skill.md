---
description: Teach your AI assistant Vunor with one command, so that it writes the right classes, settings and components.
---

# AI Skill

A skill is a set of instructions for an AI assistant. With the one for Vunor, your assistant knows the classes, the settings and the props of the components, and does not guess them.

```bash
npx skills add mav-rik/vunor
```

The command asks which assistant you use: Claude Code, Cursor, Windsurf, Codex and others. More about skills is on [skills.sh](https://skills.sh).

## What it knows

- Installing the theme alone, with Vue, and with Nuxt
- Scopes, layers, surfaces and dark mode
- All options of `presetVunor()`
- Changing and adding styles
- The components, with their props and typical mistakes

## Try it

Ask, for example:

- "Set up Vunor in this Vite app with our brand colour #5b4be0."
- "Build a settings page with Vunor cards and a form."
- "Make all filled buttons pills."

## These docs as text

Assistants without skills can read the docs as plain text: [llms.txt](/llms.txt){target="_self"} lists the pages, [llms-full.txt](/llms-full.txt){target="_self"} contains them all.
