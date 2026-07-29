<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import { applyDiscount } from "@utils/applyDiscount";
import { itemImage } from "@utils/itemImage";
import { maska as vMaska } from "@directives/maska";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Furniture from "@icons/Furniture.vue";
import Check from "@icons/Check.vue";
import Diamond from "@icons/Diamond.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";

const settings = useSettingsStore();
const giftPassport = ref("");
const isGift = ref(false);
const selectedKey = ref(null);
const selected = computed(() =>
  settings.furnituresList.find((e) => e.Key == selectedKey.value),
);
const amountRaw = ref(0);
const confirming = ref(false);
const dialogShow = ref(false);

const amount = computed(() => {
  if (typeof amountRaw.value === "string") {
    const n = parseInt(amountRaw.value.replace(/\D/g, ""));
    return isNaN(n) ? 1 : n;
  }
  return amountRaw.value < 0 ? 1 : amountRaw.value;
});

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show) => {
  if (show) {
    confirming.value = false;
    isGift.value = false;
    giftPassport.value = "";
  }
  dialogShow.value = show;
};

const increment = () => {
  if (amount.value >= 99999) return;
  amountRaw.value = amount.value + 1;
};
const decrement = () => {
  if (amount.value <= 1) return;
  amountRaw.value = amount.value - 1;
};
const onBlur = () => {
  if (!amount.value || amount.value <= 1) amountRaw.value = 1;
};
const openBuyDialog = () => {
  if (!amount.value || amount.value <= 0) return;
  openDialog(true);
};

const select = (key) => {
  amountRaw.value = 1;
  selectedKey.value = key;
};
const setCategory = (category) => {
  settings.furnitures.activeCategory = category;
};

const buy = () => {
  if (
    confirming.value ||
    typeof selectedKey.value !== "string" ||
    !selected.value ||
    !amount.value ||
    amount.value <= 0
  )
    return;
  if (isGift.value && (!giftPassport.value || giftPassport.value.length < 1))
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Por favor, insira um passaporte válido para presentear.",
    });
  confirming.value = true;
  fetchNui("FurnituresBuy", {
    Index: selectedKey.value,
    Amount: amount.value,
    Passport: isGift.value ? parseInt(giftPassport.value) : undefined,
  })
    .then((res) => {
      if (res && selected.value)
        settings.player.Gemstone -=
          applyDiscount(selected.value.Price, selected.value.Discount) *
          amount.value;
    })
    .finally(() => openDialog(false));
};

onMounted(() => {
  settings.furnitures.activeCategory =
    settings.furnitures.categories[0] || "Todos";
});
</script>

<template>
  <div class="content-page catalog-page flex flex-col items-stretch gap-4">
    <PageTitle title="Móveis" :icon="Furniture" gemstone />
    <div class="catalog-layout flex-1 flex items-stretch gap-4 overflow-hidden">
      <Empty
        v-if="settings.filteredFurnitures.length <= 0"
        text="Não há nenhum móvel disponível para compra."
      />
      <template v-else>
        <Container
          class="catalog-detail w-[20rem] flex flex-col items-center text-center py-7 px-6 overflow-hidden"
        >
          <template v-if="selected">
            <Container class="size-28 min-h-28 p-2.5">
              <img :src="itemImage(selected.Index)" class="w-full h-full" />
            </Container>
            <div
              class="relative -mt-3 rounded bg-from/70 py-1 px-4 flex items-center gap-2"
            >
              <div
                :class="[
                  'flex items-center gap-1.5',
                  theme.grayscale ? 'text-white' : 'text-main',
                ]"
              >
                <Diamond class="w-3.5 h-3.5" />
                <p>{{
                  format(applyDiscount(selected.Price, selected.Discount))
                }}</p>
              </div>
              <p
                v-if="selected.Discount && selected.Discount < 1"
                class="line-through text-xs opacity-20"
              >
                {{ format(selected.Price) }}
              </p>
            </div>
            <p class="mt-4 text-xl font-semibold">{{ selected.Name }}</p>
            <div class="my-6 w-6 h-1 rounded bg-white/5"></div>
            <div
              :class="[
                'flex-1 text-white/50 overflow-hidden overflow-y-auto scrollbar-hide',
                { 'opacity-0': !selected.Description },
              ]"
              v-html="selected.Description"
            ></div>
            <div
              class="mt-6 flex items-stretch gap-5 w-full h-14 min-h-14 max-h-14"
            >
              <Container class="flex-1 h-full flex items-stretch p-2.5 gap-2.5">
                <button
                  :class="[
                    'disabled:cursor-not-allowed h-full rounded-md aspect-square flex items-center justify-center bg-white/[0.025] ring-1 ring-white/5 text-white/10 transition',
                    theme.grayscale
                      ? 'hover:bg-white hover:ring-white hover:text-from'
                      : 'hover:bg-main hover:ring-main hover:text-mainText',
                  ]"
                  @click="decrement"
                  :disabled="amount <= 0"
                >
                  <ChevronLeft class="w-3 h-3" />
                </button>
                <input
                  type="text"
                  class="min-w-2 flex-1 bg-transparent text-center font-semibold"
                  v-model="amountRaw"
                  @blur="onBlur"
                  v-maska="'#####'"
                />
                <button
                  :class="[
                    'disabled:cursor-not-allowed h-full rounded-md aspect-square flex items-center justify-center bg-white/[0.025] ring-1 ring-white/5 text-white/10 transition',
                    theme.grayscale
                      ? 'hover:bg-white hover:ring-white hover:text-from'
                      : 'hover:bg-main hover:ring-main hover:text-mainText',
                  ]"
                  @click="increment"
                  :disabled="amount >= 99999"
                >
                  <ChevronRight class="w-3 h-3" />
                </button>
              </Container>
              <button
                :class="[
                  'cursor-pointer w-14 min-w-14 max-w-14 rounded-md ring-1 transition-colors flex items-center justify-center',
                  theme.grayscale
                    ? 'text-white bg-white/10 ring-white/10 hover:bg-white hover:text-from'
                    : 'text-main bg-main/10 ring-main/10 hover:bg-main hover:text-mainText',
                ]"
                @click="openBuyDialog"
              >
                <Check class="w-5 h-5" />
              </button>
            </div>
          </template>
          <div
            v-else
            class="w-full h-full flex flex-col items-center justify-center text-center text-white/40"
          >
            <div class="size-16 rounded-2xl bg-main/[0.08] ring-1 ring-main/15 flex items-center justify-center">
              <Furniture class="size-7 text-main" />
            </div>
            <p class="mt-5 font-semibold text-white/70">Escolha um móvel</p>
            <p class="mt-2 w-48 text-xs leading-relaxed">
              Selecione uma peça no catálogo para consultar detalhes e comprar.
            </p>
          </div>
        </Container>
        <div class="catalog-browser flex-1 flex flex-col items-stretch gap-3 min-w-0">
          <div
            v-if="settings.furnitures.categories.length > 0"
            class="flex items-center flex-wrap gap-2"
          >
            <Container
              v-for="(category, ci) in settings.furnitures.categories"
              :key="ci"
              :class="[
                'filter-chip py-2 px-4 cursor-pointer transition',
                settings.furnitures.activeCategory == category
                  ? theme.grayscale
                    ? '!bg-white/30 !ring-white/50'
                    : '!bg-main/30 !ring-main/50'
                  : theme.grayscale
                    ? 'hover:bg-white/10 hover:ring-white/50'
                    : 'hover:bg-main/10 hover:ring-main/50',
              ]"
              @click="setCategory(category)"
            >
              {{ category }}
            </Container>
          </div>
          <Empty
            v-if="settings.filteredFurnitures.length <= 0"
            text="Não há nenhum item para ser exibido."
          />
          <div
            v-else
            class="catalog-grid flex-1 overflow-hidden overflow-y-auto grid grid-cols-5 auto-rows-min gap-3 pr-1 scrollbar-hide"
          >
            <Container
              v-for="item in settings.filteredFurnitures"
              :key="item.Key"
              :class="[
                'catalog-card h-[10.5rem] flex items-center justify-center relative cursor-pointer transition',
                item == selected
                  ? theme.grayscale
                    ? '!bg-white/30 !ring-white/50'
                    : '!bg-main/30 !ring-main/50'
                  : item.Discount && item.Discount < 1
                    ? theme.grayscale
                      ? '!bg-white/10 !ring-white/20 hover:!bg-white/20 hover:!ring-white/50'
                      : '!bg-main/10 !ring-main/20 hover:!bg-main/20 hover:!ring-main/50'
                    : theme.grayscale
                      ? 'hover:bg-white/20 hover:ring-white/50'
                      : 'hover:bg-main/20 hover:ring-main/50',
              ]"
              @click="select(item.Key)"
            >
              <div
                v-if="item.Discount && item.Discount < 1"
                :class="[
                  'absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-center py-1 px-2 rounded-b text-xs',
                  theme.grayscale
                    ? 'bg-white/20 text-white'
                    : 'bg-from/50 text-main',
                ]"
              >
                {{ Math.floor(Math.abs(100 * (item.Discount - 1))) }}% OFF
              </div>
              <img
                :src="itemImage(item.Index)"
                loading="lazy"
                class="relative z-0 w-16 h-16 mb-5 object-contain"
              />
              <p class="absolute inset-x-3 bottom-8 truncate text-center text-xs font-semibold text-white/70">
                {{ item.Name }}
              </p>
              <div
                class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <div
                  :class="[
                    'flex items-center gap-1 text-sm',
                    item.Discount && item.Discount < 1
                      ? theme.grayscale
                        ? 'text-white'
                        : 'text-main'
                      : '',
                  ]"
                >
                  <Diamond class="w-2.5 h-2.5" />
                  <p>{{ format(applyDiscount(item.Price, item.Discount)) }}</p>
                </div>
                <p
                  v-if="item.Discount && item.Discount < 1"
                  class="line-through text-xs opacity-20"
                >
                  {{ format(item.Price) }}
                </p>
              </div>
            </Container>
          </div>
        </div>
      </template>
    </div>
    <Dialog
      :show="!(!dialogShow || !selected)"
      @close="openDialog(false)"
      @confirm="buy"
      title="Móveis"
      :icon="Furniture"
      :confirm-text="isGift ? 'Presentear' : 'Comprar'"
      :loading="confirming"
    >
      <div v-if="selected" class="flex flex-col items-center text-center">
        <p class="text-xl font-semibold">{{ selected.Name }}</p>
        <Container class="size-28 min-h-28 p-2.5 mt-5 relative">
          <p class="absolute top-2 right-2 text-xs text-white/50">
            x{{ format(amount) }}
          </p>
          <img :src="itemImage(selected.Index)" class="w-full h-full" />
        </Container>
        <div
          class="relative -mt-3 rounded bg-black/50 py-1 px-4 flex items-center gap-2"
        >
          <div
            :class="[
              'flex items-center gap-1.5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          >
            <Diamond class="w-3.5 h-3.5" />
            <p>
              {{
                format(
                  applyDiscount(selected.Price, selected.Discount) * amount,
                )
              }}
            </p>
          </div>
          <p
            v-if="selected.Discount && selected.Discount < 1"
            class="line-through text-xs opacity-20"
          >
            {{ format(selected.Price * amount) }}
          </p>
        </div>
        <p class="mt-8 text-white/50"
          >Deseja realmente finalizar essa compra?</p
        >
        <Container v-if="selected.Gift" class="mt-8 w-full flex items-center gap-4 p-2">
          <p class="flex-1 text-left truncate pl-4">É um presente?</p>
          <div
            class="relative bg-white/[0.025] w-40 h-10 rounded-md p-1 cursor-pointer"
            @click="isGift = !isGift"
          >
            <div class="relative size-full">
              <div
                :class="[
                  'absolute top-1/2 left-0 -translate-y-1/2 w-1/2 h-full rounded flex items-center justify-center font-semibold transition-all',
                  isGift
                    ? 'translate-x-full ' +
                      (theme.grayscale
                        ? 'bg-white text-from'
                        : 'bg-main text-mainText')
                    : 'bg-white/15',
                ]"
              >
                {{ isGift ? "SIM" : "NÃO" }}
              </div>
            </div>
          </div>
        </Container>
        <Container
          v-if="isGift"
          class="mt-2 w-full flex items-center gap-4 p-2"
        >
          <p class="flex-1 text-left truncate pl-4">Passaporte</p>
          <input
            type="text"
            class="w-40 rounded-md bg-white/[0.025] text-center py-2 px-4"
            v-model="giftPassport"
            v-maska="'############'"
          />
        </Container>
      </div>
    </Dialog>
  </div>
</template>
