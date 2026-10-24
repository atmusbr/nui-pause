<script setup>
import { nextTick, onMounted, onBeforeUnmount, ref, watch } from "vue";
import Dialog from "@components/Dialog.vue";
import Container from "@components/Container.vue";
import Input from "@components/Input.vue";
import Barcode from "@icons/Barcode.vue";
import fetchNui from "@utils/fetchNui";

const props = defineProps({ show: Boolean });
const emit = defineEmits(["close"]);
const code = ref("");
const loading = ref(false);
const error = ref("");
const input = ref(null);
let previousFocus;

const close = () => {
  if (!loading.value) emit("close");
};

watch(() => props.show, async (show) => {
  if (show) {
    previousFocus = document.activeElement;
    code.value = "";
    error.value = "";
    await nextTick();
    input.value?.focus();
  } else if (previousFocus?.isConnected) {
    previousFocus.focus();
  }
});

const redeem = async () => {
  if (!props.show || loading.value || !code.value.trim()) return;
  loading.value = true;
  error.value = "";
  try {
    // Feedback de sucesso/recusa vem do evento Notify já emitido pelo servidor.
    const success = await fetchNui("Code", { Code: code.value.trim() });
    if (success === true) {
      code.value = "";
      emit("close");
    } else {
      error.value = "Não foi possível resgatar este código. Confira o aviso e tente novamente.";
    }
  } catch {
    error.value = "Não foi possível conectar. Tente novamente.";
  } finally {
    loading.value = false;
    await nextTick();
    if (props.show) input.value?.focus();
  }
};

// O Escape deste modal não deve fechar o pause. Mantém o teclado no diálogo.
const onKeydown = (event) => {
  if (!props.show) return;
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  } else if (event.key === "Tab") {
    const controls = [...document.querySelectorAll('#redeem-code-dialog button:not(:disabled), #redeem-code-dialog input:not(:disabled)')];
    if (!controls.length) return;
    const index = controls.indexOf(document.activeElement);
    if (index === -1 || (event.shiftKey && index === 0) || (!event.shiftKey && index === controls.length - 1)) {
      event.preventDefault();
      controls[event.shiftKey ? controls.length - 1 : 0].focus();
    }
  }
};
onMounted(() => window.addEventListener("keydown", onKeydown, true));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown, true));
</script>

<template>
  <Dialog id="redeem-code-dialog" :show="show" title="Resgatar Código" :icon="Barcode"
    confirm-text="Resgatar" :loading="loading" :confirm-disabled="!code.trim()" @close="close" @confirm="redeem">
    <div class="flex flex-col items-center gap-5">
      <Container class="size-28 p-4">
        <img :src="'./images/barcode.webp'" alt="" class="size-full object-contain mix-blend-luminosity" />
      </Container>
      <p class="text-white/50 text-center max-w-96">
        Tem um código? Insira abaixo para resgatar suas recompensas.
      </p>
    </div>
    <form class="mt-6" @submit.prevent="redeem">
      <Input id="redeem-code-input" ref="input" v-model="code" label="Código" placeholder="Digite seu código"
        autocomplete="off" spellcheck="false" :disabled="loading" :aria-invalid="!!error"
        aria-describedby="redeem-code-error" @update:model-value="error = ''" />
      <p id="redeem-code-error" role="status" :class="['text-sm text-white/60 text-center', error ? 'mt-3' : '']">{{ error }}</p>
    </form>
  </Dialog>
</template>
