<script setup>
import NoSignal from "@icons/NoSignal.vue";

defineProps({ text: { default: "Nada encontrado." } });
</script>

<template>
  <div
    class="size-full flex flex-col items-center justify-center gap-4 text-white/45"
  >
    <div class="size-14 rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.08] flex items-center justify-center">
      <NoSignal class="size-7" />
    </div>
    <p class="text-sm font-medium">{{ text }}</p>
  </div>
</template>
