<script setup>
import { ref, computed, onMounted } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Navigation } from "swiper/modules";
import { notify } from "@/stores/notifications";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { applyDiscount } from "@utils/applyDiscount";
import { itemImage } from "@utils/itemImage";
import { maska as vMaska } from "@directives/maska";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Experience from "@components/Experience.vue";
import Bag from "@icons/Bag.vue";
import Box from "@icons/Box.vue";
import Card from "@icons/Card.vue";
import Heart from "@icons/Heart.vue";
import Medic from "@icons/Medic.vue";
import Diamond from "@icons/Diamond.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";

const settings = useSettingsStore();
const loading = ref(true);
const experience = ref([]);
const shopping = ref([]);

const sortedExperience = computed(() =>
  [...experience.value].sort((a, b) => a[0].localeCompare(b[0])),
);

const avatarError = (event) => (event.target.src = "./images/user.svg");
const getBox = (index) => {
  if (!settings.homeBoxes[index]) return null;
  const boxIndex = settings.homeBoxes[index] - 1;
  return settings.boxes[boxIndex] || null;
};
const hasBox = (index) => {
  if (!settings.homeBoxes[index]) return false;
  const boxIndex = settings.homeBoxes[index] - 1;
  return boxIndex >= 0 && settings.boxes[boxIndex] !== undefined;
};

const giftPassport = ref("");
const isGift = ref(false);
const selectedKey = ref(null);
const selectedSale = computed(() =>
  settings.sales.find((sale) => sale.Key === selectedKey.value),
);
const confirming = ref(false);
const dialogShow = ref(false);

import { formatNumber as format } from "@utils/formatNumber";

const openDialog = (show, key) => {
  if (show && typeof key === "string") {
    confirming.value = false;
    selectedKey.value = key;
  }
  dialogShow.value = show;
};

const buy = () => {
  if (
    confirming.value ||
    typeof selectedKey.value !== "string" ||
    !selectedSale.value
  )
    return;
  if (isGift.value && (!giftPassport.value || giftPassport.value.length < 1))
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Por favor, insira um passaporte válido para presentear.",
    });
  confirming.value = true;
  fetchNui("StoreBuy", {
    Index: selectedKey.value,
    Amount: 1,
    Passport: isGift.value ? parseInt(giftPassport.value) : undefined,
  })
    .then((response) => {
      if (response && selectedSale.value) {
        settings.player.Gemstone -= applyDiscount(
          selectedSale.value.Price,
          selectedSale.value.Discount,
        );
        shopping.value.unshift({
          Index: selectedSale.value.Index,
          Name: settings.player.Name,
          Amount: 1,
        });
      }
    })
    .finally(() => openDialog(false));
};

onMounted(() => {
  loading.value = true;
  fetchNui("Home")
    .then((data) => {
      if (!data) return;
      const { Player, Experience: playerExperience, Shopping } = data;
      settings.player.Passport = Player.Passport;
      settings.player.Name = Player.Name;
      settings.player.Blood = Player.Blood;
      settings.player.Medic = Player.Medic;
      settings.player.Playing = Player.Playing;
      settings.player.Bank = Player.Bank;
      settings.player.Gemstone = Player.Gemstone;
      experience.value = playerExperience;
      shopping.value = Shopping;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="content-page home-page flex flex-col gap-4">
    <Loading v-if="loading" text="Carregando dados." />
    <template v-else>
      <div class="grid grid-cols-[1.2fr_0.8fr] gap-4 h-[17rem] min-h-[17rem]">
        <Container class="home-profile-card relative p-6 flex flex-col justify-between">
          <div class="flex items-center gap-4">
            <div class="size-16 min-w-16 rounded-2xl overflow-hidden bg-white/[0.06] ring-1 ring-white/10">
              <img
                :src="settings.player.Avatar || './images/user.svg'"
                class="size-full object-cover"
                @error="avatarError"
              />
            </div>
            <div class="min-w-0">
              <h1 class="mt-1 text-2xl font-bold tracking-tight truncate">
                {{ settings.player.Name }}
              </h1>
              <div class="mt-2 flex items-center gap-2 text-xs text-white/40">
                <span class="rounded-md bg-white/[0.05] ring-1 ring-white/[0.07] px-2 py-1">
                  #{{ settings.player.Passport }}
                </span>
                <span class="truncate">{{ settings.player.Playing }}</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-4 gap-2.5">
            <div class="home-stat">
              <Card class="size-4 text-main" />
              <div class="min-w-0">
                <p class="home-stat-label">Saldo</p>
                <p class="home-stat-value truncate">
                  {{ theme.currency }}{{ format(settings.player.Bank) }}
                </p>
              </div>
            </div>
            <div class="home-stat">
              <Diamond class="size-4 text-main" />
              <div class="min-w-0">
                <p class="home-stat-label">Diamantes</p>
                <p class="home-stat-value">{{ format(settings.player.Gemstone) }}</p>
              </div>
            </div>
            <div class="home-stat">
              <Medic class="size-4 text-main" />
              <div class="min-w-0">
                <p class="home-stat-label">Plano de saúde</p>
                <p class="home-stat-value">
                  {{
                    !settings.player.Medic || settings.player.Medic <= 0
                      ? "Inativo"
                      : `${format(settings.player.Medic)}d`
                  }}
                </p>
              </div>
            </div>
            <div class="home-stat">
              <Heart class="size-4 text-main" />
              <div>
                <p class="home-stat-label">Tipo sanguíneo</p>
                <p class="home-stat-value">{{ settings.player.Blood }}</p>
              </div>
            </div>
          </div>
        </Container>

        <Container
          v-if="theme.menus?.store"
          class="home-sale-card relative flex flex-col overflow-hidden"
        >
          <div class="flex items-center justify-between px-5 pt-5">
            <div>
              <h2 class="section-title">Promoções</h2>
            </div>
            <div class="flex gap-2">
              <button class="sales-prev mini-control">
                <ChevronLeft class="size-3.5" />
              </button>
              <button class="sales-next mini-control">
                <ChevronRight class="size-3.5" />
              </button>
            </div>
          </div>
          <Empty
            v-if="settings.sales.length <= 0"
            text="Nenhuma promoção ativa."
          />
          <Swiper
            v-else
            class="flex-1 w-full"
            :modules="[Autoplay, Navigation]"
            :loop="true"
            :slides-per-view="1"
            :autoplay="{ delay: 6500, disableOnInteraction: false }"
            :navigation="{ nextEl: '.sales-next', prevEl: '.sales-prev' }"
          >
            <SwiperSlide
              v-for="(sale, index) in settings.sales"
              :key="index"
              class="h-full"
            >
              <button
                class="size-full px-6 pb-5 pt-2 flex items-center gap-5 text-left group"
                @click="openDialog(true, sale.Key)"
              >
                <div class="size-28 min-w-28 rounded-2xl bg-main/[0.08] ring-1 ring-main/15 p-3 group-hover:bg-main/[0.12] transition-colors">
                  <img :src="itemImage(sale.Index)" class="size-full object-contain" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="mt-3 text-lg font-bold truncate">{{ sale.Name }}</p>
                  <div class="mt-3 flex items-center gap-2">
                    <Diamond class="size-3.5 text-main" />
                    <span class="font-bold text-main">
                      {{ format(applyDiscount(sale.Price, sale.Discount)) }}
                    </span>
                    <span
                      v-if="sale.Discount && sale.Discount < 1"
                      class="text-xs text-white/25 line-through"
                    >
                      {{ format(sale.Price) }}
                    </span>
                  </div>
                  <p class="mt-3 text-xs text-white/35">Ver item</p>
                </div>
              </button>
            </SwiperSlide>
          </Swiper>
        </Container>
      </div>

      <div class="flex-1 min-h-0 grid grid-cols-[1fr_22rem] gap-4">
        <div class="min-w-0 min-h-0 flex flex-col gap-4">
          <Container
            v-if="theme.menus?.store"
            class="h-[9.5rem] min-h-[9.5rem] p-4"
          >
            <div class="flex items-center justify-between mb-3">
              <div>
                <h2 class="section-title">Compras recentes</h2>
              </div>
              <span class="text-xs text-white/25">{{ shopping.length }} registros</span>
            </div>
            <div
              v-if="shopping.length <= 0"
              class="h-16 flex items-center justify-center text-sm text-white/35"
            >
              Nenhuma compra recente.
            </div>
            <div v-else class="grid grid-cols-9 gap-2">
              <div
                v-for="(item, index) in shopping.slice(0, 9)"
                :key="index"
                class="recent-item group"
              >
                <span class="absolute top-1.5 right-1.5 text-[0.6rem] text-white/30">
                  x{{ format(item.Amount) }}
                </span>
                <img
                  :src="itemImage(item.Index)"
                  loading="lazy"
                  class="size-11 object-contain"
                />
                <span class="recent-item-name">{{ item.Name }}</span>
              </div>
            </div>
          </Container>

          <div
            v-if="
              theme.menus?.boxes &&
              settings.homeBoxes.length > 0 &&
              (hasBox(0) || (settings.homeBoxes.length >= 2 && hasBox(1)))
            "
            class="flex-1 min-h-0 grid grid-cols-3 gap-3"
          >
            <template
              v-for="boxNumber in Math.min(3, settings.homeBoxes.length)"
              :key="boxNumber"
            >
              <router-link
                v-if="hasBox(boxNumber - 1)"
                :to="{
                  name: 'BoxesDetails',
                  params: {
                    id: (settings.homeBoxes[boxNumber - 1] || 1) - 1,
                  },
                }"
                class="min-w-0"
              >
                <Container class="home-box-card size-full p-5 flex items-center justify-center gap-6 group">
                  <div class="size-36 min-w-36 relative flex items-center justify-center">
                    <div class="absolute inset-2 rounded-full bg-main/10"></div>
                    <img
                      :src="`./images/boxes/${getBox(boxNumber - 1)?.Image}.png`"
                      class="relative size-full object-contain group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div class="min-w-0">
                    <h3 class="mt-1 font-bold leading-tight line-clamp-2">
                      {{ getBox(boxNumber - 1)?.Name }}
                    </h3>
                    <div class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1.5">
                      <Diamond class="size-3 text-main" />
                      <span class="text-sm font-bold text-main">
                        {{
                          format(
                            applyDiscount(
                              getBox(boxNumber - 1)?.Price,
                              getBox(boxNumber - 1)?.Discount,
                            ),
                          )
                        }}
                      </span>
                    </div>
                  </div>
                </Container>
              </router-link>
            </template>
          </div>
        </div>

        <Container class="min-h-0 p-4 flex flex-col">
          <div class="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h2 class="section-title">Experiências</h2>
            </div>
            <span class="rounded-lg bg-white/[0.04] px-2.5 py-1 text-xs text-white/35">
              {{ sortedExperience.length }}
            </span>
          </div>
          <div class="flex-1 min-h-0 mt-3 space-y-2 overflow-y-auto scrollbar-hide pr-1">
            <Experience
              v-for="(playerExperience, index) in sortedExperience"
              :key="index"
              :title="playerExperience[0]"
              :xp="playerExperience[1]"
            />
          </div>
        </Container>
      </div>
    </template>

    <Dialog
      :show="!(!dialogShow || !selectedSale)"
      @close="openDialog(false)"
      @confirm="buy"
      title="Finalizar compra"
      :icon="Bag"
      :confirm-text="isGift ? 'Presentear' : 'Comprar'"
      :loading="confirming"
    >
      <div v-if="selectedSale" class="flex flex-col items-center text-center">
        <div class="size-32 rounded-2xl bg-main/[0.08] ring-1 ring-main/15 p-4">
          <img :src="itemImage(selectedSale.Index)" class="size-full object-contain" />
        </div>
        <p class="mt-5 text-xl font-bold">{{ selectedSale.Name }}</p>
        <div class="mt-2 flex items-center gap-2">
          <Diamond class="size-4 text-main" />
          <span class="text-lg font-bold text-main">
            {{ format(applyDiscount(selectedSale.Price, selectedSale.Discount)) }}
          </span>
          <span
            v-if="selectedSale.Discount && selectedSale.Discount < 1"
            class="text-xs text-white/25 line-through"
          >
            {{ format(selectedSale.Price) }}
          </span>
        </div>
        <p class="mt-5 text-sm text-white/40">
          Confirme os dados abaixo para finalizar a compra.
        </p>

        <button
          v-if="selectedSale.Gift"
          class="form-row mt-6 w-full"
          @click="isGift = !isGift"
        >
          <span class="text-sm font-medium">Comprar como presente</span>
          <span :class="['toggle-control', { active: isGift }]">
            <span></span>
          </span>
        </button>
        <label v-if="isGift" class="form-row mt-2 w-full">
          <span class="text-sm font-medium">Passaporte</span>
          <input
            type="text"
            class="ui-input w-40 text-center"
            v-model="giftPassport"
            v-maska="'############'"
          />
        </label>
      </div>
    </Dialog>
  </div>
</template>
