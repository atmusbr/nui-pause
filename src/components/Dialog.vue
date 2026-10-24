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
  confirmDisabled: { type: Boolean, default: false },
});
const emit = defineEmits(["close", "confirm"]);

const target = useTemplateRef("target");
const dialogIgnore = [];
provide("dialogIgnore", dialogIgnore);

const close = () => {
  if (!props.loading) emit("close");
};
const confirm = () => {
  if (!props.loading && !props.confirmDisabled) emit("confirm");
};

onClickOutside(target, () => close(), { ignore: dialogIgnore });
</script>

<template>
  <Teleport to="body">
    <Transition name="fade" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center z-[9994] bg-default bg-opacity-80"
      ></div>
    </Transition>
    <Transition name="zoom" appear>
      <div
        v-if="show"
        class="fixed top-0 left-0 w-full h-full flex items-center justify-center p-8 z-[9995]"
      >
        <div
          class="bg-from/80 p-7 rounded-2xl shadow-sm ring-1 ring-white/10 flex flex-col w-[35rem] max-w-full max-h-[90vh] overflow-y-auto scrollbar-hide backdrop-blur-sm"
          ref="target"
          :id="id"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
        >
          <div
            class="shrink-0 rounded-md bg-white/[0.025] ring-1 ring-white/5 py-3 px-5 flex items-center justify-between gap-4 mb-6"
          >
            <div class="flex items-center gap-3 min-w-0">
              <component
                :is="icon"
                :class="[
                  'w-5 h-5 min-w-max',
                  theme.grayscale ? 'text-white/50' : 'text-main',
                ]"
              />
              <p class="font-semibold text-lg truncate">{{ title }}</p>
            </div>
            <button
              type="button"
              aria-label="Fechar"
              :disabled="loading"
              class="size-8 shrink-0 rounded flex items-center justify-center text-white/40 transition-colors hover:text-white hover:bg-white/5 disabled:cursor-wait focus-visible:outline-white/50"
              @click="close"
            ><Close class="w-4 h-4" /></button>
          </div>
          <slot />
          <div class="w-full shrink-0 flex flex-col items-center text-center mt-6">
            <button
              :class="[
                'rounded-md min-h-12 min-w-40 py-3 px-10 flex items-center justify-center gap-2 font-medium transition-colors',
                theme.grayscale
                  ? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/50 disabled:hover:bg-white/50'
                  : 'bg-main hover:bg-mainHover text-mainText disabled:bg-main/50 disabled:hover:bg-main/50 disabled:text-mainText/50',
              ]"
              :disabled="loading || confirmDisabled"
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
