<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { applyDiscount } from "@utils/applyDiscount";
import { formatDuration } from "@utils/formatDuration";
import { tooltip as vTooltip } from "@directives/tooltip";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import AssetImage from "@components/AssetImage.vue";
import Home from "@icons/Home.vue";
import Diamond from "@icons/Diamond.vue";
import Pin from "@icons/Pin.vue";
import PlaySquare from "@icons/PlaySquare.vue";

const settings = useSettingsStore();
const loading = ref(true);
const owned = ref([]);
const selectedIndex = ref(null);
const selected = computed(() =>
  typeof selectedIndex.value === "number"
    ? settings.propertys.list[selectedIndex.value]
    : null,
);
const confirming = ref(false);
const dialogShow = ref(false);

const filtered = computed(() =>
  settings.propertys.list
    .map((e, i) => ({ ...e, Index: i }))
    .filter((e, i) => {
      const o = owned.value[i];
      return (
        (typeof o === "number" || !o) &&
        ("Todas" === settings.propertys.activeCategory ||
          settings.propertys.categories.length <= 0 ||
          e.Category === settings.propertys.activeCategory)
      );
    }),
);

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show) => {
  if (show) confirming.value = false;
  dialogShow.value = show;
};

const confirm = () => {
  if (!confirming.value && selectedIndex.value !== null && selected.value) {
    confirming.value = true;
    fetchNui("PropertyBuy", { Index: selectedIndex.value + 1 })
      .then((res) => {
        if (!res || selectedIndex.value === null) return;
        const idx = selectedIndex.value;
        if (settings.propertys.list[idx]) {
          settings.player.Gemstone -= applyDiscount(
            settings.propertys.list[idx].Price,
            settings.propertys.list[idx].Discount,
          );
          owned.value[idx] = res;
        }
      })
      .finally(() => openDialog(false));
  }
};

const waypoint = () => {
  if (selectedIndex.value !== null && selected.value)
    fetchNui("PropertyWaypoint", { Index: selectedIndex.value + 1 });
};

onMounted(() => {
  loading.value = true;
  fetchNui("Propertys")
    .then((data) => {
      if (data) owned.value = data;
    })
    .finally(() => (loading.value = false));
  settings.propertys.activeCategory =
    settings.propertys.categories[0] || "Todas";
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Propriedades" :icon="Home" gemstone />
    <div class="flex-1 overflow-hidden">
      <Loading v-if="loading" text="Buscando lista de propriedades." />
      <Empty
        v-else-if="settings.propertys.list.length <= 0"
        text="Não há nenhuma propriedade disponível."
      />
      <div v-else class="h-full flex items-stretch gap-4">
        <div class="w-96 min-w-96">
          <Container
            :class="
              selected
                ? 'relative size-full flex flex-col items-center gap-4 text-center overflow-hidden'
                : 'size-full flex items-center justify-center text-white/50'
            "
          >
            <template v-if="selected">
              <AssetImage
                :src="`./images/propertys/${selected.Image}.webp`"
                :fallback="Home"
                class="absolute z-0 top-0 left-0 scale-[2] -translate-y-1/2 blur-[4rem] w-full aspect-square opacity-30"
              />
              <AssetImage
                :src="`./images/propertys/${selected.Image}.webp`"
                :fallback="Home" fit="cover"
                class="w-full shrink-0 aspect-video gradient-mask-b-50 -mb-20"
              />
              <button
                v-tooltip="`Marcar rota para ${selected.Name}`"
                :class="[
                  'absolute top-4 right-4 size-8 rounded transition-colors flex items-center justify-center',
                  theme.grayscale
                    ? 'text-from bg-white hover:bg-neutral-300'
                    : 'text-mainText bg-main hover:bg-mainHover',
                ]"
                @click="waypoint"
              >
                <Pin class="size-5" />
              </button>
              <div
                class="relative flex-1 w-full flex flex-col items-center gap-4 p-4 overflow-hidden"
              >
                <p class="relative text-xl font-semibold">{{
                  selected.Name
                }}</p>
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
                    <p>
                      {{
                        format(applyDiscount(selected.Price, selected.Discount))
                      }}
                    </p>
                  </div>
                  <p
                    v-if="selected.Discount && selected.Discount < 1"
                    class="line-through text-xs opacity-20"
                  >
                    {{ format(selected.Price) }}
                  </p>
                </div>
                <div class="relative w-6 h-1 rounded bg-white/5"></div>
                <div
                  class="relative flex-1 overflow-hidden flex flex-col gap-2 w-full"
                >
                  <p class="text-white/50">Benefícios</p>
                  <div
                    class="flex-1 space-y-2 overflow-hidden overflow-y-auto scrollbar-hide"
                  >
                    <Container
                      v-for="(reward, ri) in selected.Rewards"
                      :key="ri"
                      class="w-full py-2 px-4 min-h-max"
                    >
                      <component
                        :is="PlaySquare"
                        class="inline-flex w-3.5 h-3.5 mr-1.5 -mt-1 overflow-visible"
                      />
                      <span>{{ reward }}</span>
                    </Container>
                  </div>
                </div>
                <div
                  class="relative flex items-stretch gap-5 w-full h-14 min-h-14 max-h-14"
                >
                  <button
                    :class="[
                      'w-full rounded ring-1 transition-colors flex items-center justify-center gap-1 cursor-pointer group',
                      theme.grayscale
                        ? 'text-white bg-white/10 ring-white/10 hover:bg-white hover:text-from'
                        : 'text-main bg-main/10 ring-main/10 hover:bg-main hover:text-mainText',
                    ]"
                    @click="openDialog(true)"
                  >
                    <template
                      v-if="selectedIndex !== null && owned[selectedIndex]"
                    >
                      <span class="group-hover:hidden">{{
                        formatDuration(owned[selectedIndex])
                      }}</span>
                      <span class="hidden group-hover:block"> Estender </span>
                    </template>
                    <template v-else> Comprar </template>
                  </button>
                </div>
              </div>
            </template>
            <template v-else> Selecione uma propriedade ao lado </template>
          </Container>
        </div>
        <div class="flex-1 flex flex-col gap-4">
          <div class="flex items-center flex-wrap gap-2">
            <Container
              v-for="(category, ci) in settings.propertys.categories"
              :key="ci"
              :class="[
                'py-2 px-3 text-sm cursor-pointer transition',
                settings.propertys.activeCategory == category
                  ? theme.grayscale
                    ? '!bg-white/30 !ring-white/50'
                    : '!bg-main/30 !ring-main/50'
                  : theme.grayscale
                    ? 'hover:bg-white/10 hover:ring-white/50'
                    : 'hover:bg-main/10 hover:ring-main/50',
              ]"
              @click="settings.propertys.activeCategory = category"
            >
              {{ category }}
            </Container>
          </div>
          <div
            :class="[
              'flex-1 overflow-hidden overflow-y-auto scrollbar-hide',
              filtered.length > 0 ? 'grid grid-cols-3 gap-4 auto-rows-min' : '',
            ]"
          >
            <Empty
              v-if="filtered.length <= 0"
              text="Não há nenhuma propriedade disponível."
            />
            <template v-else>
              <Container
                v-for="prop in filtered"
                :key="prop.Index"
                :class="[
                  'cursor-pointer relative size-full flex flex-col items-center gap-4 text-center overflow-hidden transition',
                  selectedIndex === prop.Index
                    ? '!ring-main'
                    : theme.grayscale
                      ? 'hover:ring-white'
                      : 'hover:ring-main',
                ]"
                @click="selectedIndex = prop.Index"
              >
                <AssetImage
                  :src="`./images/propertys/${prop.Image}.webp`"
                  :fallback="Home"
                  class="absolute z-0 top-0 left-0 scale-[2] -translate-y-1/2 blur-[4rem] w-full aspect-square opacity-30"
                />
                <AssetImage
                  :src="`./images/propertys/${prop.Image}.webp`"
                  :fallback="Home" fit="cover"
                  class="w-full shrink-0 aspect-video gradient-mask-b-50 -mb-20"
                />
                <div
                  class="relative flex-1 w-full flex flex-col items-center gap-4 p-4 overflow-hidden"
                >
                  <p class="relative text-xl font-semibold">{{ prop.Name }}</p>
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
                      <p>{{
                        format(applyDiscount(prop.Price, prop.Discount))
                      }}</p>
                    </div>
                    <p
                      v-if="prop.Discount && prop.Discount < 1"
                      class="line-through text-xs opacity-20"
                    >
                      {{ format(prop.Price) }}
                    </p>
                  </div>
                </div>
              </Container>
            </template>
          </div>
        </div>
      </div>
    </div>
    <Dialog
      :show="!(!dialogShow || !selected)"
      @close="openDialog(false)"
      @confirm="confirm"
      title="Propriedade"
      :icon="Home"
      confirm-text="Comprar"
      :loading="confirming"
    >
      <div v-if="selected" class="flex flex-col items-center text-center gap-6">
        <AssetImage
          :src="`./images/propertys/${selected.Image}.webp`"
          :fallback="Home" fit="cover"
          class="w-full shrink-0 aspect-video rounded-t gradient-mask-b-50 -mb-20"
        />
        <div class="flex-1 flex flex-col items-center gap-4">
          <p class="text-xl font-semibold">{{ selected.Name }}</p>
          <div class="rounded bg-from/70 py-1 px-4 flex items-center gap-2">
            <div
              :class="[
                'flex items-center gap-1.5',
                [theme.grayscale ? 'text-white' : 'text-main'],
              ]"
            >
              <Diamond class="w-3.5 h-3.5" />
              <p>
                {{ format(applyDiscount(selected.Price, selected.Discount)) }}
              </p>
            </div>
            <p
              v-if="selected.Discount && selected.Discount < 1"
              class="line-through text-xs opacity-20"
            >
              {{ format(selected.Price) }}
            </p>
          </div>
          <div class="w-6 h-1 rounded bg-white/5"></div>
          <p class="text-white/50">Deseja realmente finalizar essa compra?</p>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<style scoped>
.gradient-mask-b-50 {
  -webkit-mask-image: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-image: linear-gradient(to bottom, #000, #0000 80%);
}
</style>
