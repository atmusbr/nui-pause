<script setup>
import { ref } from "vue";
import { theme } from "@stores/theme";
import { fetchNui } from "@utils/fetchNui";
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
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Resgatar Código" :icon="Barcode" />
    <Container
      class="flex-1 flex flex-col items-center justify-center p-6 gap-6"
    >
      <Container class="w-40 h-40 p-6">
        <img :src="'./images/barcode.png'" class="mix-blend-luminosity" />
      </Container>
      <p class="text-white/50 w-96 text-center">
        Se você tiver um código, insira-o no campo abaixo e você receberá a
        recompensa.
      </p>
      <input
        type="text"
        class="rounded-md bg-white/[0.025] ring-1 ring-white/5 py-4 px-6 text-2xl w-[30rem] text-center placeholder:text-white/50 transition-colors focus:bg-white/10"
        placeholder="Digite aqui seu código"
        v-model="code"
        @keydown.enter="redeem"
      />
      <button
        :class="[
          'rounded py-3 px-16 transition-colors cursor-pointer',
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
