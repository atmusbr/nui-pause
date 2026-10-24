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
    class="flex items-center justify-between gap-4 px-5 h-16 min-h-16 shrink-0"
  >
    <div class="flex items-center gap-3 min-w-0">
      <component
        :is="icon"
        :class="['size-5 shrink-0', theme.grayscale ? 'text-white/50' : 'text-main']"
      />
      <p class="font-semibold truncate">{{ title }}</p>
    </div>
    <div v-if="gemstone" class="flex items-center gap-3 shrink-0">
      <div class="flex items-center gap-3">
        <Diamond
          :class="['w-5 h-5', theme.grayscale ? 'text-white' : 'text-main']"
        />
        <p class="font-semibold">Diamantes</p>
      </div>
      <Container class="py-2 px-4 text-white/70 tabular-nums">
        {{ format(settings.player.Gemstone) }}
      </Container>
    </div>
    <slot v-else name="append" />
  </Container>
</template>
