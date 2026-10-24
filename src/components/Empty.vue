<script setup>
import NoSignal from "@icons/NoSignal.vue";

defineProps({ text: { default: "Nada encontrado." } });
</script>

<template>
  <div
    class="size-full min-h-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white/50"
  >
    <NoSignal class="size-10" />
    <p class="max-w-md leading-relaxed">{{ text }}</p>
  </div>
</template>
