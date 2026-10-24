<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import AssetImage from "@components/AssetImage.vue";
import Empty from "@components/Empty.vue";
import Box from "@icons/Box.vue";
import Diamond from "@icons/Diamond.vue";

const settings = useSettingsStore();
import { formatNumber as format } from "@utils/formatNumber";
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Caixas" :icon="Box" gemstone />
    <Empty
      v-if="settings.boxes.length <= 0"
      text="Não há nenhuma caixa disponível."
    />
    <div
      v-else
      class="flex-1 grid grid-cols-7 auto-rows-min gap-2.5 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <router-link
        v-for="(box, index) in settings.boxes"
        :to="{ name: 'BoxesDetails', params: { id: index } }"
        :key="index"
      >
        <Container
          :class="[
            'w-full transition group',
            theme.grayscale
              ? 'hover:bg-white/10 hover:ring-white/50'
              : 'hover:bg-main/10 hover:ring-main/50',
          ]"
        >
          <div class="pt-2 px-2 w-full">
            <Container
              :class="[
                'bg-white/[0.025] text-center h-14 p-2.5 text-sm font-semibold transition-colors flex items-center justify-center',
                theme.grayscale
                  ? 'group-hover:bg-white/10 group-hover:text-white'
                  : 'group-hover:bg-main/10 group-hover:text-main',
              ]"
            >
              <span class="line-clamp-2 leading-snug" :title="box.Name">{{ box.Name }}</span>
            </Container>
          </div>
          <div class="flex flex-col items-center p-4">
            <AssetImage
              :src="`./images/boxes/${box.Image}.webp`"
              loading="lazy"
              class="aspect-square w-9/12"
            />
            <div
              class="mt-2 relative rounded bg-from/70 py-1 px-2 flex items-center justify-center gap-1.5 whitespace-nowrap tabular-nums"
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
