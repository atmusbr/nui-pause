<script setup>
import { ref, computed, onMounted } from "vue";
import { formatDate } from "@utils/formatDate";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import fetchNui from "@utils/fetchNui";
import Trophy from "@icons/Trophy.vue";
import Medal from "@icons/Medal.vue";
import ArrowUpLine from "@icons/ArrowUpLine.vue";
import ArrowDownLine from "@icons/ArrowDownLine.vue";

const loading = ref(false);
const ranking = ref([]);
const rawDirection = ref("DESC");

const direction = computed(() =>
  ["ASC", "DESC"].includes(rawDirection.value) ? rawDirection.value : "DESC",
);
const sorted = computed(() =>
  [...ranking.value].sort((a, b) => {
    let n = a.Hours - b.Hours;
    if (n === 0) n = a.Name.localeCompare(b.Name);
    return direction.value === "ASC" ? n : -n;
  }),
);

const load = (dir, showLoading = false) => {
  if (showLoading) loading.value = true;
  fetchNui("Ranking", { Direction: dir })
    .then((data) => {
      if (data) {
        ranking.value = data;
        rawDirection.value = dir;
      }
    })
    .finally(() => (loading.value = false));
};

const formatHours = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

onMounted(() => load(direction.value, true));
</script>

<template>
  <div class="content-page flex flex-col items-stretch gap-4">
    <PageTitle title="Ranking" :icon="Trophy" />
    <Loading v-if="loading" text="Buscando ranking." />
    <Container v-else class="ranking-table flex-1 flex flex-col overflow-hidden p-3">
      <div class="table-header flex items-center w-full text-white/35 text-xs uppercase tracking-wider">
        <div class="p-3 text-center w-[7.5%] min-w-[7.5%]">Posição</div>
        <div class="p-3 text-left flex-1">Nome</div>
        <div class="p-3 text-center w-[12.5%] min-w-[12.5%]"
          >Tipo sanguíneo</div
        >
        <div class="p-3 text-center w-[16%] min-w-[16%]">Último login</div>
        <div
          class="p-3 text-center w-[12.5%] min-w-[12.5%] transition-colors cursor-pointer hover:text-white/80"
          @click="load('ASC' == direction ? 'DESC' : 'ASC')"
        >
          <span class="relative">
            Horas
            <component
              :is="'ASC' == direction ? ArrowUpLine : ArrowDownLine"
              class="absolute top-1/2 -right-5 -translate-y-1/2 w-4 h-4 min-w-4"
            />
          </span>
        </div>
      </div>
      <div
        class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
      >
        <div
          v-for="(player, index) in sorted"
          :key="index"
          :class="[
            'ranking-row flex items-center w-full min-h-12',
            index < 3
              ? 'rounded-lg ' +
                (0 == index
                  ? 'bg-gold/30'
                  : 1 == index
                    ? 'bg-silver/30'
                    : 'bg-bronze/30')
              : '',
          ]"
        >
          <div
            :class="[
              'p-3 text-center w-[7.5%] min-w-[7.5%] truncate',
              index < 3
                ? 'flex items-center justify-center ' +
                  (0 == index
                    ? 'text-gold'
                    : 1 == index
                      ? 'text-silver'
                      : 'text-bronze')
                : '',
            ]"
          >
            <Medal v-if="index < 3" class="w-6 h-6" />
            <p v-else>{{ index + 1 }}</p>
          </div>
          <div class="p-3 text-left flex-1 flex items-center gap-2">
            <p class="truncate">{{ player.Name }}</p>
            <span class="bg-white/10 px-1 rounded text-white/50 text-xs"
              >#{{ player.Passport }}</span
            >
          </div>
          <div class="p-3 text-center w-[12.5%] min-w-[12.5%] truncate">
            {{ player.Blood }}
          </div>
          <div class="p-3 text-center w-[16%] min-w-[16%] truncate">
            {{ formatDate(player.LastLogin) }}
          </div>
          <div class="p-3 text-center w-[12.5%] min-w-[12.5%] truncate">
            {{ formatHours(player.Hours) }}
          </div>
        </div>
      </div>
    </Container>
  </div>
</template>
