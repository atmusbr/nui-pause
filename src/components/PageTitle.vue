<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Container from "@components/Container.vue";
import Diamond from "@icons/Diamond.vue";

defineProps({
  icon: {},
  title: {},
  gemstone: { type: Boolean, default: false },
});

import { formatNumber as format } from "@utils/formatNumber";

const settings = useSettingsStore();
</script>

<template>
  <Container
    class="page-title flex items-center justify-between gap-5 py-4 px-5 h-[4.75rem] min-h-[4.75rem]"
  >
    <div class="flex items-center gap-3">
      <div
        :class="[
          'size-9 min-w-9 rounded-sm flex items-center justify-center ring-1',
          theme.grayscale
            ? 'bg-white/10 ring-white/15 text-white'
            : 'bg-main/15 ring-main/25 text-main',
        ]"
      >
        <component :is="icon" class="size-4" />
      </div>
      <p class="font-semibold text-lg">{{ title }}</p>
    </div>
    <div v-if="gemstone" class="flex items-center gap-3">
      <div class="flex items-center gap-3">
        <Diamond
          :class="['w-5 h-5', theme.grayscale ? 'text-white' : 'text-main']"
        />
        <p class="font-semibold">Diamantes</p>
      </div>
      <Container class="py-2 px-4 text-white/70 font-semibold">
        {{ format(settings.player.Gemstone) }}
      </Container>
    </div>
    <slot v-else name="append" />
  </Container>
</template>
