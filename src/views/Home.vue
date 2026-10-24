<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Navigation, Mousewheel, FreeMode } from "swiper/modules";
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
import RedeemCodeModal from "@components/RedeemCodeModal.vue";
import AssetImage from "@components/AssetImage.vue";
import Barcode from "@icons/Barcode.vue";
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
const codeShow = ref(false);
watch(() => [settings.display, theme.value.menus?.code], ([display, enabled]) => {
  if (!display || !enabled) codeShow.value = false;
});
const loading = ref(true);
const experience = ref([]);
const shopping = ref([]);

// Cópia ordenada — evita mutar/re-ordenar `experience` a cada render.
const sortedExperience = computed(() =>
  [...experience.value].sort((a, b) => a[0].localeCompare(b[0])),
);

const avatarError = (e) => (e.target.src = "./images/user.svg");
const getBox = (index) => {
  if (!settings.homeBoxes[index]) return null;
  const i = settings.homeBoxes[index] - 1;
  return settings.boxes[i] || null;
};
const hasBox = (index) => {
  if (!settings.homeBoxes[index]) return false;
  const i = settings.homeBoxes[index] - 1;
  return i >= 0 && settings.boxes[i] !== undefined;
};

const giftPassport = ref("");
const isGift = ref(false);
const selectedKey = ref(null);
const selectedSale = computed(() =>
  settings.sales.find((e) => e.Key === selectedKey.value),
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
    .then((res) => {
      if (res && selectedSale.value) {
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

onMounted(async () => {
  loading.value = true;
  fetchNui("Home")
    .then((data) => {
      if (!data) return;
      const { Player, Experience: Exp, Shopping } = data;
      settings.player.Passport = Player.Passport;
      settings.player.Name = Player.Name;
      settings.player.Blood = Player.Blood;
      settings.player.Medic = Player.Medic;
      settings.player.Playing = Player.Playing;
      settings.player.Bank = Player.Bank;
      settings.player.Gemstone = Player.Gemstone;
      experience.value = Exp;
      shopping.value = Shopping;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="flex items-stretch gap-4">
    <Loading v-if="loading" text="Carregando dados." />
    <template v-else>
      <div class="flex-1 min-w-0 h-full flex flex-col gap-4 overflow-hidden">
        <div class="flex-1 min-h-0 flex items-stretch gap-4">
          <Container
            v-if="theme.menus?.store"
            class="flex-1 min-w-0 flex items-center justify-center relative"
          >
            <Empty
              v-if="settings.sales.length <= 0"
              text="Não há nenhuma promoção ativa no momento."
            />
            <Swiper
              v-else
              class="size-full relative"
              :modules="[Autoplay, Navigation]"
              :loop="true"
              :slides-per-view="2.25"
              :centeredSlides="true"
              :space-between="0"
              :autoplay="{ delay: 5000, disableOnInteraction: false }"
              :navigation="{ nextEl: '.sales-next', prevEl: '.sales-prev' }"
            >
              <SwiperSlide
                v-for="(sale, index) in settings.sales"
                :key="index"
                class="size-full"
              >
                <template #default="{ isActive }">
                  <div
                    :class="[
                      'size-full flex flex-col items-center justify-center text-center transition-opacity',
                      isActive
                        ? 'cursor-pointer opacity-100 ' +
                          (theme.grayscale ? 'bg-white/[0.025]' : 'bg-main/5')
                        : 'opacity-20',
                    ]"
                    @click="isActive ? openDialog(true, sale.Key) : null"
                  >
                    <p class="font-medium">Promoção</p>
                    <p class="text-white/50 truncate w-full px-2 text-center">
                      {{ sale.Name }}
                    </p>
                    <div
                      :class="[
                        'mt-8 rounded w-24 h-24 min-w-24 min-h-24 max-w-24 max-h-24 ring-1 p-1.5',
                        theme.grayscale
                          ? 'bg-white/5 ring-white/10'
                          : 'bg-main/5 ring-main/10',
                      ]"
                    >
                      <img :src="itemImage(sale.Index)" class="w-full h-full object-contain" />
                    </div>
                    <div
                      class="mt-8 rounded bg-from/50 py-1 px-4 flex items-center gap-2"
                    >
                      <div
                        :class="[
                          'flex items-center gap-1.5 text-main',
                          theme.grayscale ? 'text-white' : 'text-main',
                        ]"
                      >
                        <Diamond class="w-3.5 h-3.5" />
                        <p>{{
                          format(applyDiscount(sale.Price, sale.Discount))
                        }}</p>
                      </div>
                      <p
                        v-if="sale.Discount && sale.Discount < 1"
                        class="line-through text-xs opacity-20"
                      >
                        {{ format(sale.Price) }}
                      </p>
                    </div>
                  </div>
                </template>
              </SwiperSlide>
              <ChevronLeft
                :class="[
                  'sales-prev absolute z-50 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer text-white/20 transition-colors size-5 -ml-24',
                  theme.grayscale ? 'hover:text-white' : 'hover:text-main',
                ]"
              />
              <ChevronRight
                :class="[
                  'sales-next absolute z-50 top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer text-white/20 transition-colors size-5 ml-24',
                  theme.grayscale ? 'hover:text-white' : 'hover:text-main',
                ]"
              />
            </Swiper>
          </Container>
          <Container
            :class="[
              'home-player flex flex-col justify-between gap-4 p-6',
              theme.menus?.store ? 'w-96' : 'w-full',
            ]"
          >
            <div class="flex items-center gap-4">
              <Container
                class="flex items-center justify-center w-12 h-12 min-w-12 min-h-12 max-w-12 max-h-12"
              >
                <img
                  :src="settings.player.Avatar || './images/user.svg'"
                  class="size-full object-cover object-center"
                  @error="avatarError"
                />
              </Container>
              <div class="flex flex-col overflow-hidden">
                <p class="font-semibold truncate" :title="settings.player.Name">
                  {{ settings.player.Name }}
                </p>
                <p class="text-white/50 text-xs leading-relaxed line-clamp-2">{{
                  settings.player.Playing
                }}</p>
              </div>
              <Container
                class="flex items-center justify-center text-sm ml-auto py-2 px-3 min-w-max"
              >
                {{ settings.player.Passport }}
              </Container>
            </div>
            <div class="flex items-center gap-3">
              <p class="text-sm font-medium text-white/70">Suas informações</p>
              <div class="h-0.5 flex-1 bg-white/5"></div>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <Card
                  :class="[
                    'w-4 h-4',
                    theme.grayscale ? 'text-white' : 'text-main',
                  ]"
                />
                <p class="text-white/40">Saldo atual:</p>
              </div>
              <p>{{ theme.currency }}{{ format(settings.player.Bank) }}</p>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <Diamond
                  :class="[
                    'w-4 h-4',
                    theme.grayscale ? 'text-white' : 'text-main',
                  ]"
                />
                <p class="text-white/40">Diamantes:</p>
              </div>
              <p>{{ format(settings.player.Gemstone) }}</p>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <Medic
                  :class="[
                    'w-4 h-4',
                    theme.grayscale ? 'text-white' : 'text-main',
                  ]"
                />
                <p class="text-white/40">Plano de Saúde:</p>
              </div>
              <p v-if="!settings.player.Medic || settings.player.Medic <= 0">
                Inativo
              </p>
              <p v-else>
                {{ format(settings.player.Medic) }} dia{{
                  1 !== settings.player.Medic ? "s" : ""
                }}
              </p>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <Heart
                  :class="[
                    'w-4 h-4',
                    theme.grayscale ? 'text-white' : 'text-main',
                  ]"
                />
                <p class="text-white/40">Tipo sanguíneo:</p>
              </div>
              <p>{{ settings.player.Blood }}</p>
            </div>
          </Container>
        </div>
        <Container
          v-if="theme.menus?.store"
          :class="[
            'h-28 min-h-28 max-h-28 flex items-stretch p-2.5',
            9 == shopping.slice(0, 9).length ? 'justify-between' : 'gap-2.5',
          ]"
        >
          <div
            v-if="shopping.length <= 0"
            class="w-full h-full flex items-center justify-center text-white/50"
          >
            Não encontramos nenhum histórico de compra.
          </div>
          <Container
            v-else
            v-for="(item, index) in shopping.slice(0, 9)"
            :key="index"
            class="aspect-square h-full flex items-center justify-center relative group"
          >
            <div
              class="absolute top-0 left-0 w-full h-full opacity-0 bg-from/50 rounded transition-opacity group-hover:opacity-100 z-20 text-xs flex items-center justify-center text-center backdrop-blur-sm"
            >
              {{ item.Name }}
            </div>
            <p
              class="absolute top-2 right-2 text-white/20 z-10 transition-opacity group-hover:opacity-0 text-[0.625rem]"
            >
              x{{ format(item.Amount) }}
            </p>
            <img :src="itemImage(item.Index)" class="relative z-0 w-16 h-16 object-contain" />
          </Container>
        </Container>
        <div
          v-if="
            theme.menus?.boxes &&
            settings.homeBoxes.length > 0 &&
            (hasBox(0) || (settings.homeBoxes.length >= 2 && hasBox(1)))
          "
          :class="[
            'flex items-stretch gap-4',
            theme.menus?.store
              ? 'h-36 min-h-36 max-h-36'
              : 'h-52 min-h-52 max-h-52',
          ]"
        >
          <template
            v-for="e in Math.min(3, settings.homeBoxes.length)"
            :key="e"
          >
            <router-link
              v-if="hasBox(e - 1)"
              :to="{
                name: 'BoxesDetails',
                params: { id: (settings.homeBoxes[e - 1] || 1) - 1 },
              }"
              class="flex-1 min-w-0"
            >
              <Container
                class="size-full px-4 relative group cursor-pointer flex items-center justify-center gap-3"
              >
                <div
                  :class="[
                    'absolute top-0 left-0 w-full h-full opacity-0 ring-1 rounded transition-opacity group-hover:opacity-100 z-20 text-sm flex items-center justify-center gap-3 text-center backdrop-blur-sm before:absolute before:top-0 before:left-0 before:w-full before:h-full before:rounded before:bg-from/60',
                    theme.grayscale
                      ? 'ring-white text-white bg-white/30'
                      : 'ring-main text-main bg-main/30',
                  ]"
                >
                  <Box class="relative w-5 h-5" />
                  <p class="relative text-xl font-semibold">Abrir caixa</p>
                </div>
                <div
                  class="relative size-24 shrink-0 aspect-square flex items-center justify-center"
                >
                  <template v-for="t in 2" :key="t">
                    <div
                      :class="[
                        'flex items-center justify-center',
                        {
                          'absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 scale-150 opacity-10':
                            1 == t,
                        },
                      ]"
                    >
                      <AssetImage
                        v-if="getBox(e - 1)"
                        :src="`./images/boxes/${getBox(e - 1)?.Image}.webp`"
                        class="size-24 shrink-0 aspect-square -rotate-[15deg]"
                      />
                    </div>
                  </template>
                </div>
                <div
                  v-if="getBox(e - 1)"
                  class="min-w-0 flex-1 flex flex-col items-center justify-center gap-2"
                >
                  <p class="font-semibold text-sm text-center leading-snug line-clamp-2" :title="getBox(e - 1).Name">
                    {{ getBox(e - 1).Name }}
                  </p>
                  <div
                    class="rounded bg-from/70 py-1 px-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm tabular-nums"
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
                            applyDiscount(
                              getBox(e - 1).Price,
                              getBox(e - 1).Discount,
                            ),
                          )
                        }}
                      </p>
                    </div>
                    <p
                      v-if="
                        getBox(e - 1).Discount && getBox(e - 1).Discount < 1
                      "
                      class="line-through text-xs opacity-20"
                    >
                      {{ format(getBox(e - 1).Price) }}
                    </p>
                  </div>
                </div>
              </Container>
            </router-link>
          </template>
        </div>
      </div>
      <div class="w-80 min-w-80 h-full flex flex-col gap-4">
        <button v-if="theme.menus?.code" type="button"
          :class="['w-full shrink-0 rounded-md ring-1 py-4 px-5 flex items-center justify-center gap-3 transition-colors focus-visible:outline-white/50', theme.grayscale ? 'bg-white/5 ring-white/10 hover:bg-white/10 text-white' : 'bg-main/10 ring-main/20 text-main hover:bg-main/20']"
          @click="codeShow = true">
          <Barcode class="size-5" />
          <span class="font-semibold">Resgatar código</span>
        </button>
        <Container class="flex-1 min-h-0 flex flex-col gap-4 p-4">
          <div class="flex items-center justify-between gap-3 shrink-0">
            <p class="text-sm font-semibold">Experiências</p>
            <p class="text-xs text-white/40">Níveis e XP</p>
          </div>
          <Empty v-if="!sortedExperience.length" text="Nenhuma experiência registrada." />
          <Swiper
            v-else
            class="w-full flex-1 min-h-0"
            :modules="[Mousewheel, FreeMode]"
            slides-per-view="auto"
            :space-between="10"
            :mousewheel="true"
            :free-mode="true"
            direction="vertical"
          >
            <SwiperSlide
              v-for="(exp, index) in sortedExperience"
              :key="index"
              class="!h-auto"
            >
              <Experience :title="exp[0]" :xp="exp[1]" />
            </SwiperSlide>
          </Swiper>
        </Container>
      </div>
    </template>
    <RedeemCodeModal :show="codeShow && settings.display && !!theme.menus?.code" @close="codeShow = false" />
    <Dialog
      :show="!(!dialogShow || !selectedSale)"
      @close="openDialog(false)"
      @confirm="buy"
      title="Loja"
      :icon="Bag"
      :confirm-text="isGift ? 'Presentear' : 'Comprar'"
      :loading="confirming"
    >
      <div
        v-if="selectedSale"
        class="flex flex-col items-center text-center"
      >
        <p class="text-xl font-semibold">{{ selectedSale.Name }}</p>
        <Container class="size-28 min-h-28 p-2.5 mt-5 relative">
          <p class="absolute top-2 right-2 text-xs text-white/50">
            x1
          </p>
          <img :src="itemImage(selectedSale.Index)" class="w-full h-full" />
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
                format(applyDiscount(selectedSale.Price, selectedSale.Discount))
              }}
            </p>
          </div>
          <p
            v-if="selectedSale.Discount && selectedSale.Discount < 1"
            class="line-through text-xs opacity-20"
          >
            {{ format(selectedSale.Price) }}
          </p>
        </div>
        <p class="mt-8 text-white/50"
          >Deseja realmente finalizar essa compra?</p
        >
        <Container v-if="selectedSale.Gift" class="mt-8 w-full flex items-center gap-4 p-2">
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
