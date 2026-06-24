<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import { itemImage } from "@utils/itemImage";
import { maska as vMaska } from "@directives/maska";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Cart from "@icons/Cart.vue";
import Search from "@icons/Search.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";

const settings = useSettingsStore();
const loading = ref(false);
const items = ref([]);
const search = ref("");
const amount = ref(0);
const price = ref("0");
const selectedIndex = ref(null);
const confirming = ref(false);
const dialogShow = ref(false);

const tax = computed(() =>
  Math.floor(
    parseInt(String(price.value).replace(/\D/g, "")) * settings.marketplaceTax,
  ),
);

const filtered = computed(() =>
  items.value
    .filter((e) => e.Name.toLowerCase().includes(search.value))
    .map((e) => {
      let value = 0;
      let color = "#4b9127";
      const total = 3600 * (e.Days || 1);
      value = ((total - (e.Durability || 0)) / total) * 100;
      if (e.Charges) value = e.Charges;
      if (value >= 61 && value <= 80) color = "#809127";
      if (value >= 41 && value <= 60) color = "#918027";
      if (value >= 21 && value <= 40) color = "#916227";
      if (value <= 20) color = "#912727";
      return {
        ...e,
        Index: items.value.indexOf(e) + 1,
        Percentage: {
          Display: value <= 1 || (value && value < 100) || !!e.Charges,
          Value: value,
          Color: color,
        },
      };
    }),
);
const selected = computed(() =>
  filtered.value.find((e) => e.Index === selectedIndex.value),
);

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show, index) => {
  if (show && index !== undefined) {
    confirming.value = false;
    amount.value = 0;
    price.value = "0";
    selectedIndex.value = index;
  }
  dialogShow.value = show;
};

const onBlur = () => {
  if (!amount.value) amount.value = 0;
  if (typeof price.value === "string" && price.value === "") price.value = "0";
};

const parseNum = (value) => {
  if (typeof value === "string") {
    const n = parseFloat(value.replace(/\D/g, ""));
    return isNaN(n) ? 0 : n;
  }
  return value;
};

watch(amount, (value) => {
  const n = parseNum(value);
  if (n !== amount.value) amount.value = n;
});

const announce = () => {
  if (!selected.value) return;
  const finalPrice = parseNum(price.value);
  return amount.value <= 0 || finalPrice <= 0
    ? notify({
        type: "vermelho",
        title: "Erro",
        text: "Você precisa informar uma quantidade e um preço maior que 0.",
      })
    : amount.value > selected.value.Amount
      ? notify({
          type: "vermelho",
          title: "Erro",
          text: "Você não tem essa quantidade de itens.",
        })
      : ((confirming.value = true),
        void fetchNui("MarketplaceAnnounce", {
          Item: selected.value.Key,
          Price: finalPrice,
          Amount: Number(amount.value),
        })
          .then((res) => {
            if (res && selected.value) {
              if (amount.value == selected.value.Amount)
                items.value.splice(selected.value.Index - 1, 1);
              else if (
                selected.value &&
                items.value[selected.value.Index - 1]
              ) {
                const idx = selected.value.Index - 1;
                if (
                  items.value[idx] &&
                  typeof items.value[idx].Amount === "number"
                )
                  items.value[idx].Amount -= amount.value;
              }
            }
          })
          .finally(() => openDialog(false)));
};

onMounted(() => {
  loading.value = true;
  fetchNui("MarketplaceInventory", { Mode: "Create" })
    .then((data) => {
      if (data) items.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Marketplace" :icon="Cart">
      <template #append>
        <div class="flex items-center gap-2">
          <div class="relative w-72">
            <Search
              class="absolute z-10 right-3 top-1/2 -translate-y-1/2 size-4 text-white/35 pointer-events-none"
            />
            <input
              type="text"
              class="relative z-0 w-full min-w-0 rounded-md placeholder:text-white/50 bg-white/[0.025] ring-1 ring-white/5 text-sm py-2 pl-3 pr-9 transition-colors focus:bg-white/10"
              placeholder="Pesquisar"
              v-model="search"
            />
          </div>
          <router-link
            :to="{ name: 'Marketplace' }"
            :class="[
              'rounded-md py-2 px-8 text-sm flex items-center gap-2 ring-1 transition',
              theme.grayscale
                ? 'bg-white text-from ring-white hover:bg-neutral-300 hover:ring-neutral-300'
                : 'bg-main text-mainText ring-main hover:bg-mainHover hover:ring-mainHover',
            ]"
          >
            <ChevronLeft class="size-4 min-w-4" />
            <p>Voltar</p>
          </router-link>
        </div>
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando itens." />
    <Empty
      v-else-if="items.length <= 0"
      text="Não há nenhum item disponível."
    />
    <div
      v-else
      class="flex-1 grid grid-cols-7 auto-rows-min gap-2.5 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Container
        v-for="item in filtered"
        :key="item.Index"
        :class="[
          'w-full transition p-3 flex flex-col items-center',
          theme.grayscale
            ? 'hover:bg-white/10 hover:ring-white/50'
            : 'hover:bg-main/10 hover:ring-main/50',
        ]"
      >
        <div class="w-full aspect-[8125/9675] flex flex-col items-center">
          <p class="truncate text-center pb-3 text-sm">{{ item.Name }}</p>
          <div class="flex-1 w-full relative flex items-center justify-center">
            <img
              :src="itemImage(item.Image)"
              loading="lazy"
              class="w-9/12 aspect-square relative z-0"
            />
            <p class="absolute top-0 right-0 text-xs text-white/50 z-10">
              x{{ format(item.Amount) }}
            </p>
            <div
              v-if="item.Percentage && item.Percentage.Display"
              class="w-full absolute left-0 bottom-0 p-2 z-10"
            >
              <div class="w-full h-1 bg-from/50 rounded-full overflow-hidden">
                <div
                  class="w-full h-1 rounded-full"
                  :style="{
                    width:
                      item.Percentage.Value <= 1
                        ? 100
                        : item.Percentage.Value + '%',
                    backgroundColor: item.Percentage.Color,
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div class="w-full border-t border-white/5 my-4"></div>
        <button
          :class="[
            'w-full flex items-center justify-center text-center py-2 px-4 rounded tracking-widest bg-white/[0.025] ring-1 ring-white/5 transition cursor-pointer',
            theme.grayscale
              ? 'hover:bg-white hover:text-black hover:ring-white'
              : 'hover:bg-main hover:text-mainText hover:ring-main',
          ]"
          @click="openDialog(true, item.Index)"
        >
          Anunciar
        </button>
      </Container>
    </div>
    <Dialog
      :show="!(!dialogShow || !selected)"
      @close="openDialog(false)"
      @confirm="announce"
      title="Anunciar Item"
      :icon="Cart"
      confirm-text="Anunciar"
      :loading="confirming"
    >
      <div v-if="selected" class="flex flex-col items-stretch gap-6">
        <div class="flex items-center gap-6">
          <Container class="w-28 h-28 p-2.5 relative">
            <img :src="itemImage(selected.Image)" class="size-full" />
          </Container>
          <div>
            <p class="text-xl font-semibold">{{ selected.Name }}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <p>Configurações do item</p>
          <div class="h-0.5 flex-1 bg-white/5"></div>
        </div>
        <div class="flex flex-col items-stretch gap-4">
          <Container class="flex items-center gap-4 p-2">
            <p class="flex-1 truncate pl-4">Quantidade do item</p>
            <input
              type="text"
              class="w-40 rounded bg-white/[0.025] text-center py-2 px-4"
              v-model="amount"
              v-maska="'############'"
              @blur="onBlur"
            />
          </Container>
          <Container class="flex items-center gap-4 p-2">
            <p class="flex-1 truncate pl-4">Preço do item</p>
            <input
              type="text"
              class="w-40 rounded bg-white/[0.025] text-center py-2 px-4"
              v-model="price"
              v-maska="`${theme.currency}#########`"
              @blur="onBlur"
            />
          </Container>
          <p class="text-sm text-center text-white/50">
            Você pagará uma taxa de
            <span class="text-white font-semibold"
              >{{ theme.currency }}{{ format(tax || 0) }}</span
            >
            para anunciar esse item.
          </p>
        </div>
      </div>
    </Dialog>
  </div>
</template>
