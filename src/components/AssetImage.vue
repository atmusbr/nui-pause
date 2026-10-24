<script setup>
import { ref, watch } from "vue";
import Box from "@icons/Box.vue";

const props = defineProps({
  src: String,
  alt: { type: String, default: "" },
  loading: { type: String, default: "eager" },
  fit: { type: String, default: "contain" },
  fallback: { type: Object, default: () => Box },
});
const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });
</script>

<template>
  <div class="flex items-center justify-center">
    <img v-if="src && !failed" :src="src" :alt="alt" :loading="loading"
      :class="['size-full object-center', fit === 'cover' ? 'object-cover' : 'object-contain']" @error="failed = true" />
    <component :is="fallback" v-else class="w-1/2 h-1/2 text-white/25" aria-hidden="true" />
  </div>
</template>
