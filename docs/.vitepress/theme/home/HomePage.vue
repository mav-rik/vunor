<script setup lang="ts">
import ButtonsSection from './ButtonsSection.vue'
import ComponentsSection from './ComponentsSection.vue'
import CoverageSection from './CoverageSection.vue'
import FamilySection from './FamilySection.vue'
import HeroSection from './HeroSection.vue'
import MeaningSection from './MeaningSection.vue'
import PaletteSection from './PaletteSection.vue'
import PlainSection from './PlainSection.vue'
import SizesSection from './SizesSection.vue'
import SkillSection from './SkillSection.vue'
import StartSection from './StartSection.vue'
import ThemeSection from './ThemeSection.vue'
import './home.css'
</script>

<template>
  <div class="landing">
    <HeroSection />
    <ThemeSection />
    <PaletteSection />
    <SizesSection />
    <MeaningSection />
    <ButtonsSection />
    <ComponentsSection />
    <PlainSection />
    <CoverageSection />
    <SkillSection />
    <FamilySection />
    <StartSection />
  </div>
</template>
