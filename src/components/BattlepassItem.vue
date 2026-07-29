<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { itemImage } from "@utils/itemImage";
import Container from "@components/Container.vue";

const props = defineProps({
  ready: { type: Boolean },
  current: { type: Boolean },
  available: { type: Boolean },
  unlocked: { type: Boolean },
  item: {},
  mode: {},
  number: {},
});
const emit = defineEmits(["rescue"]);
const settings = useSettingsStore();

const rescue = () => emit("rescue", props.mode, props.number);
const onEnter = (e) => settings.showTooltip(e, props.item);
const onLeave = () => settings.hideTooltip();
const onMove = (e) => settings.updateTooltipPosition(e);

import { formatNumber as format } from "@utils/formatNumber";
</script>

<template>
  <Container
    :class="[
      'battlepass-reward size-full flex items-center justify-center p-4 relative z-10',
      [
        available
          ? theme.grayscale
            ? '!bg-white/20 ring-white/20'
            : '!bg-main/10 ring-main/20'
          : '',
        unlocked
          ? theme.grayscale
            ? 'transition-colors group hover:!bg-white/10 hover:!ring-white/20'
            : 'transition-colors group hover:!bg-main/10 hover:!ring-main/20'
          : '',
      ],
    ]"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @mousemove="onMove"
  >
    <div
      :class="[
        'absolute top-3 right-2 bg-black/20 rounded-md py-1 px-2 text-xs',
        current
          ? theme.grayscale
            ? 'transition-colors group-hover:text-white'
            : 'transition-colors group-hover:text-main'
          : '',
      ]"
    >
      x{{ format(item.Amount) }}
    </div>
    <img
      :src="itemImage(item.Data.Index)"
      loading="lazy"
      class="w-full h-full object-contain object-center"
    />
    <button
      v-if="ready"
      :class="[
        'cursor-pointer absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center py-1.5 px-3 rounded-lg text-xs font-bold transition-colors',
        theme.grayscale
          ? 'bg-white text-from hover:bg-neutral-300'
          : 'bg-main text-mainText hover:bg-mainHover',
      ]"
      @click="rescue"
    >
      Resgatar
    </button>
  </Container>
</template>
