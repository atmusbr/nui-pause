<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Container from "@components/Container.vue";

const props = defineProps({ title: {}, xp: {} });
const settings = useSettingsStore();

const radius = 20.5;
const circumference = 2 * Math.PI * radius;

const level = computed(() => {
  let count = 0;
  let value = 0;
  for (const threshold of settings.levels)
    if (props.xp >= threshold) {
      value = threshold;
      count++;
    }
  return {
    current: [count, value],
    next: [
      count + 1 > settings.levels.length ? settings.levels.length : count + 1,
      count + 1 > settings.levels.length
        ? settings.levels[settings.levels.length - 1]
        : settings.levels[count],
    ],
  };
});

const percent = computed(() => {
  const base = level.value.current[1] ?? 0;
  const span = (level.value.next[1] ?? 0) - base;
  if (span <= 0) return 0;
  const p = ((props.xp - base) / span) * 100;
  return p > 100 ? 100 : p < 0 ? 0 : p;
});

import { formatNumber as format } from "@utils/formatNumber";
</script>

<template>
  <Container class="p-4 flex items-center gap-3">
    <div class="relative shrink-0">
      <svg class="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
        <circle
          class="stroke-white/5"
          :r="radius"
          :cx="22"
          :cy="22"
          fill="transparent"
          :stroke-width="3"
        />
        <circle
          :r="radius"
          :cx="22"
          :cy="22"
          fill="transparent"
          :stroke-width="3"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="circumference * ((100 - percent) / 100)"
          :class="[
            'transition-all',
            theme.grayscale ? 'stroke-white' : 'stroke-main',
          ]"
        />
      </svg>
      <p
        class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 font-semibold"
      >
        {{ level.current[0] }}
      </p>
    </div>
    <div class="flex-1 overflow-hidden space-y-1">
      <div class="flex items-end justify-between gap-3 text-sm">
        <p class="font-semibold truncate">{{ title }}</p>
        <p class="text-white/40 whitespace-nowrap text-xs tabular-nums">{{ format(xp) }} XP</p>
      </div>
      <div class="rounded h-1.5 w-full bg-white/5 overflow-hidden">
        <div
          :class="['h-full rounded', theme.grayscale ? 'bg-white' : 'bg-main']"
          :style="{ width: `${percent}%` }"
        ></div>
      </div>
    </div>
  </Container>
</template>
