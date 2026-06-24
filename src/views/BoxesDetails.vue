<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { applyDiscount } from "@utils/applyDiscount";
import { itemImage } from "@utils/itemImage";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Dialog from "@components/Dialog.vue";
import Box from "@icons/Box.vue";
import Diamond from "@icons/Diamond.vue";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

const id = Array.isArray(route.params.id)
  ? route.params.id[0]
  : route.params.id;
const box = settings.boxes.find((_, i) => i.toString() === id);
if (!box) router.push({ name: "Boxes" });

const audioCache = {};
const itemFactor = 11 * (box && box.Rewards ? box.Rewards.length : 1);
const gapFactor = 0.5 * (box && box.Rewards ? box.Rewards.length : 1);

const won = ref(null);
const dialogShow = ref(false);
const openDialog = (show, index) => {
  if (show && index !== undefined)
    won.value = box && box.Rewards[index] ? box.Rewards[index] : null;
  dialogShow.value = show;
};

const translateInit = ref(`-${2 * itemFactor + 2 * gapFactor}rem`);
const rouletteX = ref("0rem");
const transitionStyle = ref({});
const rouletteStyle = computed(() => ({
  transform: `translateX(${rouletteX.value})`,
  ...transitionStyle.value,
}));

const playSound = (name) => {
  let audio;
  if (audioCache[name]) audio = audioCache[name];
  else {
    audio = new Audio(`sounds/${name}.mp3`);
    audio.load();
    audioCache[name] = audio;
  }
  audio.play();
};

const spinning = ref(false);
const open = async () => {
  if (!spinning.value && box && id)
    await fetchNui("OpenBox", { Index: parseInt(id) + 1 }).then((res) => {
      if (res) {
        (async (target) => {
          spinning.value = true;
          transitionStyle.value.transitionProperty = "all";
          transitionStyle.value.transitionTimingFunction =
            "cubic-bezier(0.4, 0, 0.2, 1)";
          transitionStyle.value.transitionDuration = "6000ms";
          const distance =
            17 * (itemFactor + gapFactor) + 11 * target + 0.5 * target;
          rouletteX.value = `-${distance}rem`;
          playSound("roulette");
          setTimeout(function () {
            setTimeout(() => {
              spinning.value = false;
              transitionStyle.value.transitionProperty = "";
              transitionStyle.value.transitionTimingFunction = "";
              transitionStyle.value.transitionDuration = "";
              const itemOffset = 11 * target;
              const gapOffset = 0.5 * target;
              rouletteX.value = `-${itemOffset + gapOffset}rem`;
              openDialog(true, target);
              playSound("win");
            }, 300);
          }, 6000);
        })(res - 1);
        settings.player.Gemstone -= applyDiscount(box.Price, box.Discount);
      }
    });
};

import { formatNumber as format } from "@utils/formatNumber";
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Caixas" :icon="Box" gemstone />
    <div
      class="flex-1 flex flex-col items-stretch gap-8 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <template v-if="box && box.Rewards && box.Rewards.length > 0">
        <div
          class="mt-1 w-full rounded-md bg-white/[0.025] ring-1 ring-white/5 py-6 relative"
        >
          <div class="absolute top-0 left-1/2 -translate-x-1/2 h-full">
            <div
              :class="[
                'absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1',
                theme.grayscale ? 'bg-white' : 'bg-main',
              ]"
            ></div>
            <div
              :class="[
                'w-1 h-full bg-gradient-to-b',
                theme.grayscale
                  ? 'from-white via-white/0 to-white'
                  : 'from-main via-main/0 to-main',
              ]"
            ></div>
            <div
              :class="[
                'absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-1',
                theme.grayscale ? 'bg-white' : 'bg-main',
              ]"
            ></div>
          </div>
          <div class="overflow-hidden w-full" ref="boxRewards">
            <div class="-translate-x-[5.5rem]">
              <div :style="{ translate: translateInit }">
                <div class="translate-x-1/2">
                  <div class="flex items-center gap-2" :style="rouletteStyle">
                    <template v-for="n in 22" :key="n">
                      <Container
                        v-for="(reward, ri) in box.Rewards"
                        :key="`${n}-${ri}`"
                        class="p-3 flex flex-col items-center gap-4 w-44 min-w-44 max-w-44"
                      >
                        <div class="w-full text-right text-white/50 text-xs">
                          x{{ format(reward.Amount) }}
                        </div>
                        <img
                          :src="itemImage(reward.Image)"
                          class="aspect-square w-9/12 object-contain object-center"
                        />
                        <Container class="text-center truncate p-2 w-full">
                          {{ reward.Name }}
                        </Container>
                      </Container>
                    </template>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="flex items-center justify-center gap-5">
          <p>{{ box ? box.Name : "" }}</p>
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
                format(box ? applyDiscount(box.Price, box.Discount) : 0)
              }}</p>
            </div>
            <p
              v-if="box && box.Discount < 1"
              class="line-through text-xs opacity-20"
            >
              {{ format(box ? box.Price : 0) }}
            </p>
          </div>
        </div>
        <button
          :class="[
            'flex items-center py-3 px-8 rounded tracking-widest transition-colors mx-auto disabled:cursor-not-allowed',
            theme.grayscale
              ? 'bg-white text-from hover:bg-neutral-300 disabled:bg-white/30'
              : 'bg-main text-mainText hover:bg-mainHover disabled:bg-main/30 disabled:text-white/50',
          ]"
          :disabled="
            spinning ||
            settings.player.Gemstone <
              (box ? applyDiscount(box.Price, box.Discount) : 0)
          "
          @click="open"
        >
          {{
            settings.player.Gemstone >=
            (box ? applyDiscount(box.Price, box.Discount) : 0)
              ? "Abrir caixa"
              : "Saldo insuficiente"
          }}
        </button>
        <div class="grid grid-cols-7 gap-2.5">
          <Container
            v-for="(reward, ri) in box.Rewards"
            :key="ri"
            class="p-3 flex flex-col items-center gap-4 w-full"
          >
            <div class="w-full text-right text-white/50 text-xs">
              x{{ format(reward.Amount) }}
            </div>
            <img :src="itemImage(reward.Image)" class="aspect-square w-9/12" />
            <Container class="text-center truncate p-2 w-full">
              {{ reward.Name }}
            </Container>
          </Container>
        </div>
      </template>
      <div v-else class="flex-1 flex items-center justify-center text-white/50">
        Não existem recompensas nessa caixa.
      </div>
    </div>
    <Dialog
      :show="!(!dialogShow || !won)"
      @close="openDialog(false)"
      @confirm="openDialog(false)"
      title="Caixa"
      :icon="Box"
      confirm-text="Ok"
    >
      <Container
        v-if="won"
        class="mx-auto p-3 flex flex-col items-center gap-4 w-full min-w-44"
      >
        <div class="w-full text-right text-white/50 text-xs">
          x{{ format(won.Amount) }}
        </div>
        <div class="w-44 flex items-center justify-center">
          <img
            :src="itemImage(won.Image)"
            class="aspect-square w-9/12 object-contain object-center"
          />
        </div>
        <Container class="text-center truncate p-2 w-full">
          {{ won.Name }}
        </Container>
      </Container>
    </Dialog>
  </div>
</template>
