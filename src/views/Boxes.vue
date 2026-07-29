<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Empty from "@components/Empty.vue";
import Box from "@icons/Box.vue";
import Diamond from "@icons/Diamond.vue";

const settings = useSettingsStore();
import { formatNumber as format } from "@utils/formatNumber";
</script>

<template>
  <div class="content-page flex flex-col items-stretch gap-4">
    <PageTitle title="Caixas" :icon="Box" gemstone />
    <Empty
      v-if="settings.boxes.length <= 0"
      text="Não há nenhuma caixa disponível."
    />
    <div
      v-else
      class="boxes-grid flex-1 grid grid-cols-5 auto-rows-min gap-3 overflow-hidden overflow-y-auto pr-1 scrollbar-hide"
    >
      <router-link
        v-for="(box, index) in settings.boxes"
        :to="{ name: 'BoxesDetails', params: { id: index } }"
        :key="index"
      >
        <Container
          :class="[
            'box-card h-[14rem] w-full transition group',
            theme.grayscale
              ? 'hover:bg-white/10 hover:ring-white/50'
              : 'hover:bg-main/10 hover:ring-main/50',
          ]"
        >
          <div class="flex h-full flex-col items-center justify-between p-4">
            <div class="w-full">
              <p class="mt-1 truncate text-sm font-bold">{{ box.Name }}</p>
            </div>
            <img
              :src="`./images/boxes/${box.Image}.png`"
              loading="lazy"
              class="size-28 object-contain transition-transform group-hover:scale-105"
            />
            <div
              class="relative rounded-lg bg-black/20 py-1.5 px-3 flex items-center gap-2"
            >
              <div
                :class="[
                  'flex items-center gap-1.5',
                  theme.grayscale ? 'text-white' : 'text-main',
                ]"
              >
                <Diamond class="size-3.5 min-w-3.5" />
                <p>{{ format(box.Price * box.Discount) }}</p>
              </div>
              <p
                v-if="box.Discount < 1"
                class="line-through text-xs opacity-20"
              >
                {{ format(box.Price) }}
              </p>
            </div>
          </div>
        </Container>
      </router-link>
    </div>
  </div>
</template>
