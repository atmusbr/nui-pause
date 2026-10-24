<script setup>
import { ref, computed, onMounted } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";
import fetchNui from "@utils/fetchNui";
import { applyDiscount } from "@utils/applyDiscount";
import { formatDuration } from "@utils/formatDuration";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import AssetImage from "@components/AssetImage.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Select from "@components/Select.vue";
import Star from "@icons/Star.vue";
import Diamond from "@icons/Diamond.vue";
import Item from "@icons/Item.vue";
import Vehicle from "@icons/Vehicle.vue";
import PlaySquare from "@icons/PlaySquare.vue";

const settings = useSettingsStore();
const loading = ref(true);
const owned = ref([]);
const slidesPerView = computed(() => (settings.premium.length <= 3 ? 3 : 3.5));
const selectables = ref([]);
const selectedIndex = ref(null);
const selected = computed(() =>
  typeof selectedIndex.value === "number"
    ? settings.premium[selectedIndex.value]
    : null,
);
const confirming = ref(false);
const dialogShow = ref(false);

const rewardIcons = { Item, Vehicle };
const rewardIcon = (type) => rewardIcons[type] || PlaySquare;

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show, index) => {
  if (show && typeof index === "number") {
    confirming.value = false;
    selectedIndex.value = index;
    selectables.value = [];
  }
  dialogShow.value = show;
};

const confirm = () => {
  if (!confirming.value && selectedIndex.value !== null && selected.value) {
    if (
      selected.value.Selectables &&
      Array.isArray(selected.value.Selectables) &&
      Array.isArray(selectables.value)
    ) {
      const filled = selectables.value.filter((v) => v != null && v !== "");
      if (filled.length < selected.value.Selectables.length)
        return notify({
          type: "vermelho",
          title: "Erro",
          text: "Você precisa selecionar pelo menos um valor em cada um dos campos.",
        });
      if (new Set(filled).size !== filled.length)
        return notify({
          type: "vermelho",
          title: "Erro",
          text: "Existem valores selecionados iguais, os valores selecionados devem ser diferentes uns dos outros.",
        });
    }
    confirming.value = true;
    fetchNui("PremiumBuy", {
      Index: selectedIndex.value + 1,
      Selectables: selectables.value,
    })
      .then((res) => {
        if (!res || selectedIndex.value === null) return;
        const idx = selectedIndex.value;
        if (settings.premium[idx]) {
          settings.player.Gemstone -= applyDiscount(
            settings.premium[idx].Price,
            settings.premium[idx].Discount,
          );
          owned.value[idx] = res;
        }
      })
      .finally(() => openDialog(false));
  }
};

onMounted(() => {
  loading.value = true;
  fetchNui("Premium")
    .then((data) => {
      if (data) owned.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Premium" :icon="Star" gemstone />
    <div class="flex-1 flex items-stretch gap-4 overflow-hidden">
      <Loading v-if="loading" text="Buscando lista de premium." />
      <Empty
        v-else-if="settings.premium.length <= 0"
        text="Não há nenhum premium disponível."
      />
      <Swiper
        v-else
        class="flex-1 h-full"
        :slides-per-view="slidesPerView"
        :space-between="16"
      >
        <SwiperSlide
          v-for="(item, index) in settings.premium"
          :key="index"
          class="overflow-hidden"
        >
          <Container
            class="w-full h-full flex flex-col items-center gap-4 text-center p-4"
          >
            <img
              :src="`./images/premium/${item.Image}.webp`"
              class="absolute z-0 top-0 left-0 scale-[2] -translate-y-1/2 blur-[4rem] w-full opacity-30"
              @error="$event.target.style.display = 'none'"
            />
            <div
              v-if="owned[index]"
              :class="[
                'absolute z-50 rotate-45 translate-x-[19.3%] translate-y-[15%] origin-top-left inset-[0_0_auto_auto] [clip-path:inset(0_-100%)] shadow-[0_0_0_999px]',
                theme.grayscale
                  ? 'bg-white text-from shadow-white'
                  : 'bg-main text-mainText shadow-main',
              ]"
            >
              Ativo
            </div>
            <Container class="relative w-28 h-28 p-2.5">
              <AssetImage
                :src="`./images/premium/${item.Image}.webp`"
                :fallback="Star"
                class="w-full h-full"
              />
            </Container>
            <div
              class="relative rounded bg-from/70 py-1 px-4 flex items-center gap-2"
            >
              <div
                :class="[
                  'flex items-center gap-1.5',
                  theme.grayscale ? 'text-white' : 'text-main',
                ]"
              >
                <Diamond class="w-3.5 h-3.5" />
                <p>{{ format(applyDiscount(item.Price, item.Discount)) }}</p>
              </div>
              <p
                v-if="item.Discount && item.Discount < 1"
                class="line-through text-xs opacity-20"
              >
                {{ format(item.Price) }}
              </p>
            </div>
            <p class="relative text-xl font-semibold">{{ item.Name }}</p>
            <div class="relative w-6 h-1 rounded bg-white/5"></div>
            <div
              class="relative flex-1 overflow-hidden flex flex-col gap-2 w-full"
            >
              <p class="text-white/50">Benefícios</p>
              <div
                class="flex-1 space-y-2 overflow-hidden overflow-y-auto scrollbar-hide"
              >
                <Container
                  v-for="(reward, ri) in item.Rewards"
                  :key="ri"
                  class="w-full py-2 px-4 min-h-max"
                >
                  <component
                    :is="rewardIcon(reward.Type)"
                    class="inline-flex w-3.5 h-3.5 mr-1.5 -mt-1 overflow-visible"
                  />
                  <span
                    >{{ reward.Name
                    }}{{
                      "Vehicle" == reward.Type &&
                      reward.Amount &&
                      reward.Amount > 0
                        ? ` (${reward.Amount} dias)`
                        : ""
                    }}</span
                  >
                </Container>
              </div>
            </div>
            <div
              class="relative flex items-stretch gap-5 w-full h-14 min-h-14 max-h-14"
            >
              <div
                :class="[
                  'w-full rounded ring-1 transition-colors flex items-center justify-center gap-1 cursor-pointer group',
                  theme.grayscale
                    ? 'text-white bg-white/10 ring-white/10 hover:bg-white hover:text-from'
                    : 'text-main bg-main/10 ring-main/10 hover:bg-main hover:text-mainText',
                ]"
                @click="openDialog(true, index)"
              >
                <template v-if="owned[index]">
                  <span class="group-hover:hidden">{{
                    formatDuration(owned[index])
                  }}</span>
                  <span class="hidden group-hover:block"> Estender </span>
                </template>
                <template v-else> Comprar </template>
              </div>
            </div>
          </Container>
        </SwiperSlide>
      </Swiper>
    </div>
    <Dialog
      :show="!(!dialogShow || !selected)"
      @close="openDialog(false)"
      @confirm="confirm"
      title="Premium"
      :icon="Star"
      confirm-text="Comprar"
      :loading="confirming"
    >
      <div v-if="selected" class="flex flex-col items-center text-center gap-4">
        <Container class="w-28 h-28 p-2.5">
          <AssetImage
            :src="`./images/premium/${selected.Image}.webp`"
            :fallback="Star"
            class="w-full h-full"
          />
        </Container>
        <div class="rounded bg-from/70 py-1 px-4 flex items-center gap-2">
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
        <p class="text-xl font-semibold">{{ selected.Name }}</p>
        <div class="w-6 h-1 rounded bg-white/5"></div>
        <div
          v-if="selected.Selectables && selected.Selectables.length > 0"
          class="w-full flex flex-col gap-4 overflow-hidden overflow-y-auto scrollbar-hide max-h-72"
        >
          <div
            v-for="(sel, si) in selected.Selectables"
            :key="si"
            class="w-full relative space-y-1"
          >
            <p class="text-white/50">{{ sel.Name }}</p>
            <Select
              :options="sel.Options"
              :model-value="selectables[si]"
              @update:model-value="(v) => (selectables[si] = v)"
              hide-search
              :disabled="confirming"
            />
          </div>
        </div>
        <p class="text-white/50">Deseja realmente finalizar essa compra?</p>
      </div>
    </Dialog>
  </div>
</template>
