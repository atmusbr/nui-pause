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
  horizontal: { type: Boolean, default: false },
  iconOnly: { type: Boolean, default: false },
  danger: { type: Boolean, default: false },
});
const emit = defineEmits(["click"]);

const route = useRoute();
</script>

<template>
  <component
    :is="as === 'button' ? 'button' : 'router-link'"
    v-tooltip="title"
    :to="as === 'a' ? { name } : undefined"
    :class="[
      'group relative flex items-center text-left transition-colors',
      iconOnly
        ? 'dock-item w-11 min-w-11 h-full justify-center'
        : horizontal
        ? 'pause-tab w-auto min-w-[5.5rem] h-full px-3 flex-col justify-center gap-1.5'
        : 'w-full h-10 px-3 rounded-lg gap-3',
      as !== 'button' && (route.name === name || route.meta?.route === name)
        ? theme.grayscale
          ? 'bg-white/10 text-white ring-1 ring-white/10'
          : 'bg-main/15 text-main ring-1 ring-main/20'
        : danger
          ? 'text-red-300/45 hover:text-red-300 hover:bg-red-400/[0.05]'
          : 'text-white/45 hover:text-white/90 hover:bg-white/[0.05]',
    ]"
    @click="emit('click')"
  >
    <span
      v-if="as !== 'button' && (route.name === name || route.meta?.route === name)"
      :class="[
        iconOnly
          ? 'absolute inset-x-3 bottom-0 h-0.5'
          : horizontal
          ? 'absolute inset-x-3 bottom-0 h-0.5'
          : 'absolute left-0 top-2 bottom-2 w-0.5',
        theme.grayscale ? 'bg-white' : 'bg-main',
      ]"
    ></span>
    <component :is="icon" :class="horizontal ? 'size-4 min-w-4' : 'size-4 min-w-4'" />
    <span
      v-if="!iconOnly"
      :class="horizontal ? 'text-[0.65rem] font-semibold truncate' : 'text-sm font-medium truncate'"
    >
      {{ title }}
    </span>
  </component>
</template>
