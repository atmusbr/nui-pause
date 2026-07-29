<script setup>
import { ref } from "vue";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Barcode from "@icons/Barcode.vue";

const code = ref("");

const redeem = () => {
  if (code.value)
    fetchNui("Code", { Code: code.value }).finally(() => (code.value = ""));
};
</script>

<template>
  <div class="content-page flex flex-col items-stretch gap-4">
    <PageTitle title="Resgatar Código" :icon="Barcode" />
    <Container class="code-panel flex-1 flex flex-col items-center justify-center p-8">
      <div class="size-32 p-6 rounded-2xl bg-main/[0.08] ring-1 ring-main/15">
        <img :src="'./images/barcode.png'" class="mix-blend-luminosity" />
      </div>
      <p class="section-eyebrow mt-6">Código promocional</p>
      <h2 class="mt-2 text-2xl font-bold">Resgate sua recompensa</h2>
      <p class="mt-3 text-white/40 w-[28rem] text-center text-sm">
        Se você tiver um código, insira-o no campo abaixo e você receberá a
        recompensa.
      </p>
      <input
        type="text"
        class="ui-input mt-7 py-4 px-6 text-xl w-[30rem] text-center placeholder:text-white/25"
        placeholder="Digite aqui seu código"
        v-model="code"
        @keydown.enter="redeem"
      />
      <button
        :class="[
          'action-primary mt-3 rounded-xl py-3 px-16 font-bold transition-colors cursor-pointer',
          theme.grayscale
            ? 'bg-white text-from hover:bg-neutral-300'
            : 'bg-main text-mainText hover:bg-mainHover',
        ]"
        @click="redeem"
      >
        Resgatar
      </button>
    </Container>
  </div>
</template>
