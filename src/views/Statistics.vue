<script setup>
import { ref, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import { formatDate } from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Chart from "@icons/Chart.vue";
import Kills from "@icons/Kills.vue";
import Warning from "@icons/Warning.vue";

const settings = useSettingsStore();
const loading = ref(true);
const message = ref(null);
const kills = ref(0);
const deaths = ref(0);
const logs = ref([]);

import { formatNumber as format } from "@utils/formatNumber";

onMounted(() => {
  loading.value = true;
  fetchNui("Statistics")
    .then((data) => {
      if (!data) return;
      message.value = data.Message || null;
      const { Kills, Deaths, Logs } = data.Statistics;
      kills.value = Kills;
      deaths.value = Deaths;
      logs.value = Logs;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="flex flex-col items-stretch gap-4">
    <PageTitle title="Estatísticas" :icon="Chart" />
    <Loading v-if="loading" text="Buscando estatísticas." />
    <Empty
      v-else-if="0 === logs.length"
      text="Nenhuma estatística encontrada."
    />
    <div v-else class="flex-1 flex flex-col overflow-hidden">
      <Container
        v-if="message"
        class="relative w-full p-5 mb-6 flex items-center gap-4 overflow-hidden"
      >
        <div
          class="absolute top-0 left-0 size-full border-l-4 border-[#F6B91C] rounded-md bg-gradient-to-l from-[#F6B91C]/15"
        ></div>
        <div
          class="relative z-10 size-8 min-w-8 flex items-center justify-center bg-[#F6B91C]/15 rounded-md ring-1 ring-[#F6B91C]/20"
        >
          <Warning class="size-5 min-w-5 text-[#F6B91C]" />
        </div>
        <p class="relative z-10 text-sm text-white/80" v-html="message"></p>
      </Container>
      <div class="w-full grid grid-cols-2 gap-6 mb-6">
        <Container class="flex items-center gap-4 p-4">
          <div
            class="size-14 min-w-14 flex items-center justify-center rounded-md text-green-500 bg-green-500/20"
          >
            <Kills class="size-5 min-w-5" />
          </div>
          <div class="flex-1">
            <p class="font-semibold text-3xl">{{ format(kills) }}</p>
            <p class="text-white/50">Abates</p>
          </div>
        </Container>
        <Container class="flex items-center gap-4 p-4">
          <div
            class="size-14 min-w-14 flex items-center justify-center rounded-md text-red-500 bg-red-500/20"
          >
            <Warning class="size-5 min-w-5" />
          </div>
          <div class="flex-1">
            <p class="font-semibold text-3xl">{{ format(deaths) }}</p>
            <p class="text-white/50">Mortes</p>
          </div>
        </Container>
      </div>
      <div class="flex items-center w-full text-white/50">
        <div
          class="py-3 pr-3 text-left flex-1 text-white flex items-center gap-2"
        >
          <Chart
            :class="[
              'size-4 min-w-4',
              theme.grayscale ? 'text-white/50' : 'text-main',
            ]"
          />
          <p>Últimos registros</p>
        </div>
        <div class="p-3 text-center w-[20%] min-w-[20%]">Arma</div>
        <div class="p-3 text-center w-[16%] min-w-[16%]">Data</div>
      </div>
      <div
        class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(log, index) in logs"
          :key="index"
          class="flex items-center w-full group"
        >
          <div
            :class="[
              'h-full min-w-10 aspect-square flex items-center justify-center rounded-md',
              log.Killer.Passport === settings.player.Passport
                ? 'text-green-500 bg-green-500/20'
                : 'text-red-500 bg-red-500/20',
            ]"
          >
            <component
              :is="
                log.Killer.Passport === settings.player.Passport
                  ? Kills
                  : Warning
              "
              class="size-5 min-w-5"
            />
          </div>
          <div
            class="p-3 ml-3 text-left flex-1 truncate text-white/50 group-odd:bg-white/5 group-odd:rounded-l-md"
          >
            Você
            {{
              log.Killer.Passport === settings.player.Passport
                ? "matou"
                : "foi morto por"
            }}
            <span class="truncate text-white"
              >{{
                log.Killer.Passport === settings.player.Passport
                  ? log.Victim.Name
                  : log.Killer.Name
              }}
              <span class="bg-white/10 px-1 ml-1 rounded text-white/50 text-xs"
                >#{{
                  log.Killer.Passport === settings.player.Passport
                    ? log.Victim.Passport
                    : log.Killer.Passport
                }}</span
              ></span
            >
          </div>
          <div
            class="p-3 text-center w-[20%] min-w-[20%] truncate group-odd:bg-white/5"
          >
            {{ log.Weapon }}
          </div>
          <div
            class="p-3 text-center w-[16%] min-w-[16%] truncate group-odd:bg-white/5 group-odd:rounded-r-md"
          >
            {{ formatDate(log.Date) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
