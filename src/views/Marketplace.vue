<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { itemImage } from "@utils/itemImage";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Cart from "@icons/Cart.vue";
import Search from "@icons/Search.vue";
import ArrowUpLine from "@icons/ArrowUpLine.vue";
import ArrowDownLine from "@icons/ArrowDownLine.vue";

const settings = useSettingsStore();
const loading = ref(true);
const ads = ref([]);
const search = ref("");
const direction = ref("up");
const selectedIndex = ref(null);
const confirming = ref(false);
const dialogShow = ref(false);

const filtered = computed(() =>
  ads.value
    .filter((e) => e.Name.toLowerCase().includes(search.value))
    .sort((a, b) =>
      "up" === direction.value ? a.Price - b.Price : b.Price - a.Price,
    )
    .map((e) => {
      let value = 0;
      let color = "#4b9127";
      if (e) {
        const total = 3600 * (e.Days || 1);
        value = ((total - (e.Durability || 0)) / total) * 100;
        if (e.Charges) value = e.Charges;
        if (value >= 61 && value <= 80) color = "#809127";
        if (value >= 41 && value <= 60) color = "#918027";
        if (value >= 21 && value <= 40) color = "#916227";
        if (value <= 20) color = "#912727";
      }
      return {
        ...e,
        Percentage: {
          Display: value <= 1 || (value && value < 100) || !!e.Charges,
          Value: value,
          Color: color,
        },
      };
    }),
);
const selected = computed(() =>
  ads.value.find((e) => e.Index === selectedIndex.value),
);

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show, index) => {
  if (show && index !== undefined) {
    confirming.value = false;
    selectedIndex.value = index;
  }
  dialogShow.value = show;
};

const confirm = () => {
  if (!confirming.value && selected.value) {
    confirming.value = true;
    fetchNui("MarketplaceBuy", { Index: selected.value.Index })
      .then((res) => {
        if (res && selected.value)
          ads.value.splice(selected.value.Index - 1, 1);
      })
      .finally(() => openDialog(false));
  }
};

const toggleSort = () => {
  direction.value = "up" === direction.value ? "down" : "up";
};

onMounted(() => {
  loading.value = true;
  fetchNui("Marketplace")
    .then((data) => {
      if (data) ads.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Marketplace" :icon="Cart">
      <template #append>
        <div class="flex items-center gap-2">
          <template v-if="ads.length > 0">
            <p class="text-white/50 text-sm">Filtrar por:</p>
            <button
              class="py-1 px-2 text-sm flex items-center justify-center gap-2 cursor-pointer"
              @click="toggleSort"
            >
              <template v-if="'up' == direction">
                <p>Preço crescente</p>
                <ArrowDownLine class="size-4 min-w-4" />
              </template>
              <template v-else>
                <p>Preço decrescente</p>
                <ArrowUpLine class="size-4 min-w-4" />
              </template>
            </button>
          </template>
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
            :to="{ name: 'MarketplaceCreate' }"
            :class="[
              'rounded-md py-2 px-8 text-sm ring-1 transition',
              theme.grayscale
                ? 'bg-white text-from ring-white hover:bg-neutral-300 hover:ring-neutral-300'
                : 'bg-main text-mainText ring-main hover:bg-mainHover hover:ring-mainHover',
            ]"
          >
            Criar anúncio
          </router-link>
          <router-link
            :to="{ name: 'MarketplaceAnnounce' }"
            :class="[
              'rounded-md py-2 px-8 text-sm ring-1 transition',
              theme.grayscale
                ? 'bg-white text-from ring-white hover:bg-neutral-300 hover:ring-neutral-300'
                : 'bg-main text-mainText ring-main hover:bg-mainHover hover:ring-mainHover',
            ]"
          >
            Meus anúncios
          </router-link>
        </div>
      </template>
    </PageTitle>
    <Loading v-if="loading" text="Buscando anúncios." />
    <Empty v-else-if="ads.length <= 0" text="Não há nenhum item anunciado." />
    <div
      v-else
      class="flex-1 grid grid-cols-7 auto-rows-min gap-2.5 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Container
        v-for="ad in filtered"
        :key="ad.Index"
        :class="[
          'w-full transition p-3 flex flex-col items-center',
          theme.grayscale
            ? 'hover:bg-white/10 hover:ring-white/50'
            : 'hover:bg-main/10 hover:ring-main/50',
        ]"
      >
        <div class="w-full aspect-[8125/9675] flex flex-col items-center">
          <p class="w-full truncate text-center pb-3 text-sm">{{ ad.Name }}</p>
          <div class="flex-1 w-full relative flex items-center justify-center">
            <img
              :src="itemImage(ad.Image)"
              loading="lazy"
              class="w-9/12 aspect-square relative z-0"
            />
            <p class="absolute top-0 right-0 text-xs text-white/50 z-10">
              x{{ format(ad.Amount) }}
            </p>
            <div
              v-if="ad.Percentage && ad.Percentage.Display"
              class="w-full absolute left-0 bottom-0 p-2 z-10"
            >
              <div class="w-full h-1 bg-from/50 rounded-full overflow-hidden">
                <div
                  class="w-full h-1 rounded-full"
                  :style="{
                    width:
                      ad.Percentage.Value <= 1
                        ? 100
                        : ad.Percentage.Value + '%',
                    backgroundColor: ad.Percentage.Color,
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div class="w-full overflow-hidden">
          <p
            :class="[
              'w-full mt-2 relative rounded bg-from/50 ring-1 ring-white/10 py-1 px-4 text-center truncate',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          >
            {{ theme.currency }}{{ format(ad.Price) }}
          </p>
        </div>
        <div class="w-full border-t border-white/5 my-4"></div>
        <button
          :class="[
            'w-full flex items-center justify-center text-center py-2 px-4 rounded tracking-widest bg-white/[0.025] ring-1 ring-white/5 transition cursor-pointer disabled:hover:bg-white/[0.025] disabled:hover:ring-white/5 disabled:text-white/50 disabled:hover:text-white/50 disabled:cursor-default',
            theme.grayscale
              ? 'hover:bg-white hover:text-black hover:ring-white'
              : 'hover:bg-main hover:text-mainText hover:ring-main',
          ]"
          @click="openDialog(true, ad.Index)"
          :disabled="ad.Passport == settings.player.Passport"
        >
          {{
            ad.Passport == settings.player.Passport ? "Seu anúncio" : "Comprar"
          }}
        </button>
      </Container>
    </div>
    <Dialog
      :show="!(!dialogShow || !selected)"
      @close="openDialog(false)"
      @confirm="confirm"
      title="Comprar Item"
      :icon="Cart"
      confirm-text="Comprar"
      :loading="confirming"
    >
      <div v-if="selected" class="flex flex-col items-center text-center">
        <p class="text-xl font-semibold">{{ selected.Name }}</p>
        <Container class="size-28 p-2.5 mt-5 relative">
          <p class="absolute top-2 right-2 text-xs text-white/50">
            x{{ format(selected.Amount) }}
          </p>
          <img :src="itemImage(selected.Image)" class="size-full" />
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
            <p>{{ theme.currency }}{{ format(selected.Price) }}</p>
          </div>
        </div>
        <p class="mt-2 text-white/50"
          >Deseja realmente finalizar essa compra?</p
        >
      </div>
    </Dialog>
  </div>
</template>
