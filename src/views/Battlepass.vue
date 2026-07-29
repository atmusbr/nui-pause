<script setup>
import { ref, computed, onMounted } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Controller, FreeMode, Mousewheel } from "swiper/modules";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { formatDuration } from "@utils/formatDuration";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import BattlepassItem from "@components/BattlepassItem.vue";
import Battlepass from "@icons/Battlepass.vue";
import Clock from "@icons/Clock.vue";
import Diamond from "@icons/Diamond.vue";
import Lock from "@icons/Lock.vue";

const settings = useSettingsStore();
const loading = ref(true);
const freeRescued = ref(0);
const premiumRescued = ref(0);
const points = ref(0);
const hasPremium = ref(false);

const timeLeft = computed(() =>
  Math.max(0, settings.battlepass.finish - Date.now() / 1000),
);
const modules = [Controller, FreeMode, Mousewheel];

const levelsSwiper = ref(null);
const onLevels = (swiper) => (levelsSwiper.value = swiper);
const freeSwiper = ref(null);
const onFree = (swiper) => (freeSwiper.value = swiper);
const premiumSwiper = ref(null);
const onPremium = (swiper) => (premiumSwiper.value = swiper);
const levelsController = computed(() => ({
  control: [premiumSwiper.value, freeSwiper.value].filter((e) => e !== null),
}));

const confirming = ref(false);
const dialogShow = ref(false);
const openDialog = (show) => (dialogShow.value = show);

import { formatNumber as format } from "@utils/formatNumber";

const buy = () => {
  if (confirming.value || timeLeft.value === 0) return;
  confirming.value = true;
  fetchNui("BattlepassBuy")
    .then((res) => {
      if (res) {
        hasPremium.value = true;
        settings.player.Gemstone -= settings.battlepass.price;
      }
    })
    .finally(() => openDialog(false));
};

const rescue = (mode, number) => {
  fetchNui("BattlepassRescue", { Mode: mode, Number: number + 1 }).then(
    (res) => {
      if (res) {
        if ("Premium" == mode) premiumRescued.value = number + 1;
        else freeRescued.value = number + 1;
        points.value -= settings.battlepass.necessary;
      }
    },
  );
};

onMounted(() => {
  loading.value = true;
  fetchNui("Battlepass")
    .then((data) => {
      if (!data) return;
      const [free, premium, pts, premiumOwned] = data;
      freeRescued.value = free;
      premiumRescued.value = premium;
      points.value = pts;
      hasPremium.value = premiumOwned;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="content-page flex flex-col items-stretch gap-4">
    <PageTitle title="Passe de Batalha" :icon="Battlepass">
      <template #append>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2">
            <Clock
              :class="[
                'size-4 min-w-4',
                theme.grayscale ? 'text-white/50' : 'text-main',
              ]"
            />
            <p class="text-white/50">
              {{
                settings.battlepass.finish > 0 && timeLeft > 0
                  ? "Termina em"
                  : "Finalizado"
              }}
            </p>
            <p
              v-if="settings.battlepass.finish > 0 && timeLeft > 0"
              class="font-semibold"
            >
              {{ formatDuration(timeLeft) }}
            </p>
          </div>
          <div class="w-0.5 h-6 bg-white/10"></div>
          <div class="flex items-center gap-2">
            <p class="text-white/50"
              >Pontos para resgatar cada item do passe:</p
            >
            <p class="font-semibold">
              {{ format(settings.battlepass.necessary) }}
            </p>
          </div>
          <div class="w-0.5 h-6 bg-white/10"></div>
          <div class="flex items-center gap-2">
            <p class="text-white/50">Meus pontos:</p>
            <p class="font-semibold">{{ format(points) }}</p>
          </div>
        </div>
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col gap-4">
      <Empty
        v-if="
          settings.battlepass.free.length <= 0 &&
          settings.battlepass.premium.length <= 0
        "
        text="Não há nenhum item cadastrado no passe de batalha."
      />
      <template v-else>
        <div class="h-14 flex items-center gap-4">
          <div class="w-9"></div>
          <Container class="flex-1 h-full py-2.5">
            <Swiper
              class="h-full"
              :modules="modules"
              slides-per-view="auto"
              :space-between="0"
              :free-mode="true"
              :mousewheel="true"
              :controller="levelsController"
              @swiper="onLevels"
            >
              <SwiperSlide
                v-for="n in settings.battlepass.free.length >
                settings.battlepass.premium.length
                  ? settings.battlepass.free.length
                  : settings.battlepass.premium.length"
                :key="n"
                class="w-32 ml-2.5 first:ml-0 px-2.5"
              >
                <div
                  :class="[
                    'h-full rounded flex items-center justify-center',
                    n <=
                    (freeRescued >= premiumRescued
                      ? freeRescued
                      : premiumRescued)
                      ? theme.grayscale
                        ? 'bg-white/5 text-white'
                        : 'bg-main/10 text-main'
                      : 'text-white/50',
                  ]"
                >
                  Level {{ n }}
                </div>
              </SwiperSlide>
            </Swiper>
          </Container>
        </div>
        <div class="flex-1 flex items-center gap-4">
          <div
            :class="[
              'vertical-lr rotate-180 flex items-center justify-center w-9 min-w-9 max-w-9 py-4 rounded font-semibold relative overflow-hidden before:absolute before:top-0 before:left-0 before:w-full before:h-full before:bg-white/10',
              theme.grayscale ? 'bg-transparent' : 'bg-main/10',
            ]"
          >
            <p>GRATUITO</p>
          </div>
          <div class="flex-1 w-full h-full overflow-hidden">
            <Swiper
              class="h-full"
              :modules="modules"
              slides-per-view="auto"
              :space-between="0"
              :free-mode="true"
              :mousewheel="true"
              :controller="{ control: levelsSwiper }"
              @swiper="onFree"
            >
              <SwiperSlide
                v-for="(item, index) in settings.battlepass.free"
                :key="`free-${index}`"
                class="w-32 ml-2.5 first:ml-0"
              >
                <BattlepassItem
                  @rescue="rescue"
                  :ready="
                    index === freeRescued &&
                    points >= settings.battlepass.necessary &&
                    settings.battlepass.finish > 0
                  "
                  :current="index === freeRescued"
                  :available="index < freeRescued"
                  :unlocked="
                    points >= settings.battlepass.necessary &&
                    index === freeRescued
                  "
                  :item="item"
                  mode="Free"
                  :number="index"
                />
              </SwiperSlide>
            </Swiper>
          </div>
        </div>
        <div class="flex-1 flex items-center gap-4">
          <div
            :class="[
              'vertical-lr rotate-180 flex items-center justify-center w-9 min-w-9 max-w-9 py-4 rounded font-semibold',
              [
                theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText',
                hasPremium ? '' : 'opacity-50',
              ],
            ]"
          >
            PREMIUM
          </div>
          <div class="flex-1 w-full h-full overflow-hidden">
            <Swiper
              class="h-full"
              :modules="modules"
              slides-per-view="auto"
              :space-between="0"
              :free-mode="true"
              :mousewheel="true"
              :controller="{ control: levelsSwiper }"
              @swiper="onPremium"
            >
              <SwiperSlide
                v-for="(item, index) in settings.battlepass.premium"
                :key="`premium-${index}`"
                :class="[
                  'relative w-32 ml-2.5 first:ml-0',
                  { 'opacity-50': !hasPremium },
                ]"
              >
                <div
                  v-if="!hasPremium"
                  class="absolute z-20 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                >
                  <Lock class="size-8" />
                </div>
                <BattlepassItem
                  @rescue="rescue"
                  :ready="
                    index === premiumRescued &&
                    hasPremium &&
                    points >= settings.battlepass.necessary &&
                    settings.battlepass.finish > 0
                  "
                  :current="index === premiumRescued"
                  :available="index < premiumRescued"
                  :unlocked="
                    points >= settings.battlepass.necessary &&
                    hasPremium &&
                    index === premiumRescued
                  "
                  :item="item"
                  mode="Premium"
                  :number="index"
                />
              </SwiperSlide>
            </Swiper>
          </div>
        </div>
      </template>
    </div>
    <div class="flex items-center justify-center gap-5">
      <div
        :class="[
          'flex items-center justify-center rounded w-10 h-10',
          theme.grayscale ? 'bg-white text-from' : 'bg-main text-mainText',
        ]"
      >
        <Battlepass class="w-5 h-5" />
      </div>
      <p class="font-semibold text-xl">Passe de Batalha</p>
      <Container class="py-2 px-4 text-white/50">
        Válido até o final da temporada
      </Container>
      <div class="w-0.5 h-6 bg-white/5"></div>
      <div
        :class="[
          'bg-from/70 flex items-center gap-3 py-2 px-4 rounded font-semibold',
          theme.grayscale ? 'text-white' : 'text-main',
        ]"
      >
        <Diamond class="size-4 min-w-4" />
        <p>{{ format(settings.battlepass.price) }}</p>
      </div>
      <button
        v-if="settings.battlepass.finish > 0 && timeLeft > 0 && !hasPremium"
        :class="[
          'flex items-center py-2 px-4 rounded tracking-widest transition-colors cursor-pointer',
          theme.grayscale
            ? 'bg-white text-from hover:bg-neutral-300'
            : 'bg-main text-mainText hover:bg-mainHover',
        ]"
        @click="openDialog(true)"
      >
        Comprar
      </button>
    </div>
    <Dialog
      :show="dialogShow"
      @close="openDialog(false)"
      @confirm="buy"
      title="Passe de Batalha"
      :icon="Battlepass"
      confirm-text="Comprar"
      :loading="confirming"
    >
      <p class="text-white/50 text-center px-12">
        Você deseja realmente comprar o passe de batalha pelo valor de
        <span
          :class="[
            'font-semibold',
            theme.grayscale ? 'text-white' : 'text-main',
          ]"
        >
          <Diamond class="size-3.5 min-w-3.5 -mt-0.5 inline-flex mx-0.5" />
          {{ format(settings.battlepass.price) }}</span
        >?
      </p>
    </Dialog>
  </div>
</template>
