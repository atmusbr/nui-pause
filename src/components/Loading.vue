<script setup>
import Spinner from "@icons/Spinner.vue";

defineProps({ text: { default: "Carregando" } });
</script>

<template>
  <div
    class="size-full flex flex-col items-center justify-center gap-4 text-white/45"
  >
    <div class="size-14 rounded-2xl bg-main/10 ring-1 ring-main/20 flex items-center justify-center">
      <Spinner class="size-7 text-main" />
    </div>
    <p class="text-sm font-medium">{{ text }}</p>
  </div>
</template>
