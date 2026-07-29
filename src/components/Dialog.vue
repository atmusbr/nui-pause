<script setup>
import { provide, useTemplateRef } from "vue";
import { onClickOutside } from "@vueuse/core";
import { theme } from "@stores/theme";
import Container from "@components/Container.vue";
import Spinner from "@icons/Spinner.vue";
import Close from "@icons/Close.vue";

const props = defineProps({
  id: { type: String, required: false },
  show: { type: Boolean, required: true, default: false },
  confirmText: { type: String, required: false, default: "Ok" },
  title: { type: String, required: true, default: "Título" },
  icon: { type: Object, required: true },
  loading: { type: Boolean, required: false, default: false },
});
const emit = defineEmits(["close", "confirm"]);

const target = useTemplateRef("target");
const dialogIgnore = [];
provide("dialogIgnore", dialogIgnore);

const close = () => {
  if (!props.loading) emit("close");
};
const confirm = () => {
  if (!props.loading) emit("confirm");
};

onClickOutside(target, () => close(), { ignore: dialogIgnore });
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center z-[9994] bg-[#050711]/90"
      ></div>
    </Transition>
    <Transition name="zoom" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center p-8 z-[9995]"
      >
        <div
          class="dialog-panel bg-from p-7 rounded-sm flex flex-col w-[35rem] ring-1 ring-white/10"
          ref="target"
        >
          <div
            class="overflow-hidden rounded-sm border-l-2 border-main/70 bg-white/[0.035] ring-1 ring-white/[0.08] p-5 px-6 flex items-center justify-between mb-8"
          >
            <div class="flex items-center gap-4">
              <component
                :is="icon"
                :class="[
                  'w-5 h-5 min-w-max',
                  theme.grayscale ? 'text-white/50' : 'text-main',
                ]"
              />
              <p class="font-extrabold text-lg">{{ title }}</p>
            </div>
            <Close
              class="w-4 h-4 text-white/20 min-w-max transition-colors hover:text-white/50 cursor-pointer"
              @click="close"
            />
          </div>
          <slot />
          <div class="w-full flex flex-col items-center text-center mt-8">
            <button
              :class="[
                'rounded-sm py-3 px-16 flex items-center gap-2 font-bold transition-colors',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50 disabled:hover:bg-white/50'
                  : 'bg-main hover:bg-mainHover text-mainText disabled:bg-main/50 disabled:hover:bg-main/50 disabled:text-mainText/50',
              ]"
              :disabled="loading"
              @click="confirm"
            >
              <Spinner v-if="loading" class="size-5 min-w-5" />
              <p>{{ confirmText }}</p>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
