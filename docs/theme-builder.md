---
layout: page
sidebar: false
pageClass: builder-page
title: Theme Builder
description: Set every option of a Vunor theme and see it live, in light and dark. Take it with you as a JSON file for your UnoCSS config.
---

<script setup>
import { defineAsyncComponent } from 'vue'

const ThemeBuilder = defineAsyncComponent(
  () => import('./.vitepress/theme/builder/ThemeBuilder.vue')
)
</script>

<div class="builder-head">

# Theme Builder

Set colours, spacing, rounding and text, and see buttons, fields and a small app change with them. Then take your theme as a JSON file for the UnoCSS config of your app. Nothing leaves your browser.

<noscript>

This page makes the styles in your browser, so it needs JavaScript. You can also write the settings by hand: see [Theme](/guide/theme-settings).

</noscript>

</div>

<ClientOnly><ThemeBuilder /></ClientOnly>
