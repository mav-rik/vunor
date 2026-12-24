<script setup lang="ts">
import StartLinks from './StartLinks.vue'

/** The squares of a golden rectangle, one for each colour role: x, y, size in a field of 34 × 21. */
const SQUARES = [
  ['primary', 0, 0, 21],
  ['secondary', 21, 0, 13],
  ['good', 26, 13, 8],
  ['error', 21, 16, 5],
  ['warn', 21, 13, 3],
  ['neutral', 24, 13, 2],
  ['grey', 24, 15, 1],
  ['primary light', 25, 15, 1],
] as const
</script>

<template>
  <section class="hero">
    <div class="inner">
      <div class="text">
        <p class="name">Vunor</p>
        <h1>Pick a colour. Get a whole theme.</h1>
        <p class="line">
          Vunor is a theme for UnoCSS, the engine that makes CSS from class names. Choose colours,
          spacing and rounding once, and every button, input, card and menu follows, in light and
          dark.
        </p>
        <StartLinks also="Try it below" href="#try" />
      </div>
      <div class="golden" aria-hidden="true">
        <i
          v-for="[role, x, y, size] in SQUARES"
          :key="role"
          :class="role"
          :style="{ '--x': x, '--y': y, '--size': size }"
        >
          <svg v-if="role === 'primary'" viewBox="0 0 64 64">
            <path class="first" d="M4 10h18.5l21 44H25z" />
            <path class="second" d="M49 10h11L44.3 41.6l-5.5-11.3z" />
          </svg>
          <b v-else-if="role === 'secondary'">Aa</b>
          <svg v-else-if="role === 'good'" viewBox="0 0 24 24">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
          <svg v-else-if="role === 'error'" viewBox="0 0 24 24">
            <path d="M7 7l10 10M17 7 7 17" />
          </svg>
        </i>
      </div>
    </div>
  </section>
</template>

<style scoped>
.landing .hero {
  margin-top: calc((var(--vp-nav-height) + var(--vp-layout-top-height, 0px)) * -1);
  padding-top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px) + 32px);
  padding-bottom: 56px;
  background: linear-gradient(var(--band), var(--vp-c-bg));
}
.inner {
  display: grid;
  justify-items: center;
  gap: 36px;
  text-align: center;
}
.name {
  margin: 0 0 14px;
  color: var(--vp-c-brand-1);
  font-family: var(--font-display);
  font-stretch: 112%;
  font-size: 22px;
  font-weight: 760;
}
h1 {
  max-width: 11em;
  margin-inline: auto;
  font-size: clamp(34px, 9.4vw, 52px);
  font-weight: 820;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.line {
  max-width: 34em;
  margin: 18px 0 0;
  color: var(--vp-c-text-2);
  font-size: 19px;
  line-height: 1.5;
  text-wrap: pretty;
}
.start-links {
  justify-content: center;
  margin-top: 28px;
}

.golden {
  --unit: calc(min(88vw, 420px) / 34);

  position: relative;
  order: -1;
  width: calc(var(--unit) * 34);
  height: calc(var(--unit) * 21);
  /* The rounding of the theme is in em: it follows the size of the square. */
  font-size: calc(var(--unit) * 1.9);
}
i {
  --gap: calc(var(--unit) * 0.32);

  position: absolute;
  left: calc(var(--unit) * var(--x) + var(--gap) / 2);
  top: calc(var(--unit) * var(--y) + var(--gap) / 2);
  display: grid;
  place-items: center;
  width: calc(var(--unit) * var(--size) - var(--gap));
  height: calc(var(--unit) * var(--size) - var(--gap));
  border-radius: calc(var(--c-radius) * var(--size) / 13);
  font-style: normal;
  transition:
    background-color 0.2s,
    border-radius 0.2s;
}
.primary {
  background: var(--c-primary-600);
}
.primary.light {
  background: var(--c-primary-300);
}
.secondary {
  background: var(--c-secondary-200);
  color: var(--c-secondary-900);
}
.good {
  background: var(--c-good-600);
}
.error {
  background: var(--c-error-600);
}
.warn {
  background: var(--c-warn-400);
}
.neutral {
  background: var(--c-neutral-400);
}
.grey {
  background: var(--c-grey-500);
}
svg {
  width: 60%;
}
/* The letter of the logo: its strokes are 1.618 to 1 wide. */
.first {
  fill: #fff;
  stroke: #fff;
}
.second {
  fill: var(--c-secondary-200);
  stroke: var(--c-secondary-200);
}
.first,
.second {
  stroke-width: 4;
  stroke-linejoin: round;
}
.good path,
.error path {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
b {
  font-family: var(--font-display);
  font-size: calc(var(--unit) * 6.4);
  font-weight: 700;
  line-height: 1;
}
@media (min-width: 900px) {
  .landing .hero {
    padding-top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px) + 56px);
    padding-bottom: 72px;
  }
  /* The golden cut again */
  .inner {
    grid-template-columns: 1fr 1.1fr;
    align-items: center;
    justify-items: start;
    gap: 56px;
    text-align: left;
  }
  h1 {
    margin-inline: 0;
  }
  .start-links {
    justify-content: flex-start;
  }
  .golden {
    --unit: calc(min(46vw, 590px) / 34);

    order: 0;
    justify-self: end;
  }
}
</style>
