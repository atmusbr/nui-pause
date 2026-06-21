<script setup>
import { computed, onMounted, onBeforeUnmount, useTemplateRef } from "vue";

const props = defineProps({
  visible: { type: Boolean, default: false },
  mouseX: { default: 0 },
  mouseY: { default: 0 },
});

const tooltip = useTemplateRef("tooltip");

const style = computed(() => {
  if (!tooltip.value)
    return {
      left: `${props.mouseX}px`,
      top: `${props.mouseY}px`,
      transform: "translate(0, 0)",
    };
  const box = tooltip.value.getBoundingClientRect();
  const w = window.innerWidth;
  const h = window.innerHeight;
  let left = props.mouseX + 12;
  let top = props.mouseY + 12;
  if (left + box.width > w) left = w - box.width - 10;
  if (left < 0) left = 10;
  if (top + box.height > h) top = h - box.height - 10;
  if (top < 0) top = 10;
  return { left: `${left}px`, top: `${top}px`, transform: "translate(0, 0)" };
});

onMounted(() => {
  if (tooltip.value) document.body.appendChild(tooltip.value);
});
onBeforeUnmount(() => {
  if (tooltip.value && tooltip.value.parentNode)
    tooltip.value.parentNode.removeChild(tooltip.value);
});
</script>

<template>
  <Transition name="fade">
    <div
      v-if="visible"
      ref="tooltip"
      class="fixed z-[9999] bg-from/90 ring-1 ring-white/10 py-4 px-5 rounded-md pointer-events-none w-80 text-sm"
      :style="style"
    >
      <slot />
    </div>
  </Transition>
</template>
