<script setup>
import { useSettingsStore } from "@/stores/settings";
import { computed, onMounted, onUnmounted, ref } from "vue";
import { formatNumber, formatWeight } from "@utils/formatNumber";
import { theme } from "@/stores/theme";

const store = useSettingsStore();
const tooltipRef = ref(null);
const rarityNames = {
  common: "Comum",
  rare: "Raro",
  epic: "Épico",
  legendary: "Lendário",
};

const style = computed(() => {
  if (!tooltipRef.value)
    return {
      left: `${store.tooltip.position.x}px`,
      top: `${store.tooltip.position.y}px`,
      transform: "translate(0, 0)",
    };
  const rect = tooltipRef.value.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = store.tooltip.position.x + 12;
  let top = store.tooltip.position.y + 12;
  if (left + rect.width > vw) left = vw - rect.width - 10;
  if (left < 0) left = 10;
  if (top + rect.height > vh) top = vh - rect.height - 10;
  if (top < 0) top = 10;
  return { left: `${left}px`, top: `${top}px`, transform: "translate(0, 0)" };
});

onMounted(() => {
  if (tooltipRef.value) document.body.appendChild(tooltipRef.value);
});
onUnmounted(() => {
  if (tooltipRef.value && tooltipRef.value.parentNode)
    tooltipRef.value.parentNode.removeChild(tooltipRef.value);
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="store.display && store.tooltip.display
      "
      ref="tooltipRef"
      class="fixed z-[9999] bg-from/90 py-4 px-5 rounded-md pointer-events-none w-80 text-sm"
      :style="style"
    >
      <div v-if="store.tooltip.item">
        <h3 class="text-lg font-semibold">
          {{ store.tooltip.item.Data.Name }}
        </h3>
        <p
          v-if="store.tooltip.item.Data.Description"
          class="text-white/50 text-xs mt-1"
          v-html="store.tooltip.item.Data.Description"
        ></p>
        <div class="flex items-center gap-2 my-3">
          <div class="flex-1 border-t border-white/10" />
          <div class="size-2 border border-white/10 rotate-45" />
          <div class="flex-1 border-t border-white/10" />
        </div>
        <div class="text-xs space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-white/50">Quantidade:</span>
            <span>x{{ formatNumber(store.tooltip.item.Amount) }}</span>
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Weight &&
              store.tooltip.item.Data.Weight > 0
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Peso:</span>
            <span>{{ formatWeight((store.tooltip.item.Amount || 1) * store.tooltip.item.Data.Weight) }} Kg</span>
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Economy &&
              store.tooltip.item.Data.Economy > 0
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Economia:</span>
            <span
              >{{ theme.currency
              }}{{ formatNumber(store.tooltip.item.Data.Economy) }}</span
            >
          </div>
          <div
            v-if="
              store.tooltip.item.Data.Rarity &&
              rarityNames[store.tooltip.item.Data.Rarity]
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Raridade:</span>
            <span
              :class="{
                'text-common': 'common' == store.tooltip.item.Data.Rarity,
                'text-rare': 'rare' == store.tooltip.item.Data.Rarity,
                'text-epic': 'epic' == store.tooltip.item.Data.Rarity,
                'text-legendary': 'legendary' == store.tooltip.item.Data.Rarity,
              }"
            >
              {{ rarityNames[store.tooltip.item.Data.Rarity] }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
