<script setup>
import { useRoute } from "vue-router";
import { theme } from "@stores/theme";
import { tooltip as vTooltip } from "@directives/tooltip";

const props = defineProps({
  as: { default: "a" },
  name: {},
  title: {},
  icon: {},
  onClick: {},
});

const route = useRoute();
</script>

<template>
  <component
    :is="as === 'button' ? 'button' : 'router-link'"
    v-tooltip="title"
    :aria-label="title"
    :aria-current="as !== 'button' && (route.name === name || route.meta?.route === name) ? 'page' : undefined"
    class="pause-menu-item size-10 shrink-0 rounded-md flex items-center justify-center"
    :to="as === 'a' ? { name } : undefined"
    :class="
      as === 'button'
        ? 'p-2 transition-colors text-white/50 hover:text-white'
        : route.name === name || route.meta?.route === name
          ? theme.grayscale
            ? 'p-2 transition-colors drop-shadow-white text-white'
            : 'p-2 transition-colors drop-shadow-menu text-main'
          : 'p-2 transition-colors text-white/50 hover:text-white'
    "
    @click="onClick"
  >
    <component :is="icon" class="size-5 min-w-max" />
  </component>
</template>
