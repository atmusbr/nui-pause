<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@/stores/theme";
import { formatNumber as format } from "@utils/formatNumber";
import { itemImage } from "@/utils/itemImage";
import { computed } from "vue";
import Container from "./Container.vue";

const props = defineProps({
  reward: { type: Object },
  disabled: { type: Boolean },
  size: {
    type: String,
    default: "default",
  },
});

const settings = useSettingsStore();

const item = computed(() => {
  const data = theme.value.items[props.reward.Item];

  if (!data) return null;

  return {
    Item: props.reward.Item,
    Amount: props.reward.Amount,
    Data: data,
  };
});

const onEnter = (e) => {
  if (props.disabled || !item.value) return;
  settings.showTooltip(e, item.value);
};
const onLeave = () => settings.hideTooltip();
const onMove = (e) => settings.updateTooltipPosition(e);
</script>

<template>
  <Container
    v-if="item"
    class="box-reward flex w-full flex-col items-center gap-3 p-3"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @mousemove="onMove"
  >
    <div class="w-full text-right text-xs text-white/50">
      x{{ format(reward.Amount) }}
    </div>

    <img
      :src="item.Data ? itemImage(item.Data.Index) : ''"
      :class="[
        'aspect-square object-contain object-center',
        size === 'small' ? 'w-36' : 'w-9/12',
      ]"
    />

    <div class="w-full truncate text-center text-xs font-semibold text-white/65">
      {{ item.Data.Name }}
    </div>
  </Container>
</template>
