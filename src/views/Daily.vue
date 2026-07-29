<script setup>
import { ref, computed, onMounted } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Gift from "@icons/Gift.vue";
import Lock from "@icons/Lock.vue";

const current = ref(0);
const loading = ref(true);
const lastRescue = ref("01-01-1991");
const settings = useSettingsStore();

const canRescue = computed(() => {
  if (!lastRescue.value || !/^\d{2}-\d{2}-\d{4}$/.test(lastRescue.value))
    lastRescue.value = "01-01-1991";
  const parts = lastRescue.value.split("-");
  const last = new Date(
    parseInt(parts[2] || "1991"),
    parseInt(parts[1] || "01") - 1,
    parseInt(parts[0] || "01"),
  ).getTime();
  const now = new Date();
  return (
    new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() > last
  );
});

const rescue = async (day) => {
  if (day > current.value)
    fetchNui("DailyRescue", { Day: day })
      .then((ok) => {
        if (!ok) return;
        const now = new Date();
        lastRescue.value = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
        current.value = day;
      })
      .finally(() => (loading.value = false));
};

onMounted(() => {
  loading.value = true;
  fetchNui("Daily")
    .then((data) => {
      if (!data) return;
      const [last, day] = data;
      lastRescue.value = last;
      current.value = day;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div class="content-page flex flex-col items-stretch gap-4">
    <PageTitle title="Recompensa Diária" :icon="Gift" />
    <Loading v-if="loading" text="Buscando recompensas." />
    <div
      v-else
      class="daily-grid flex-1 grid grid-cols-5 auto-rows-min gap-3 overflow-hidden overflow-y-auto pr-1 scrollbar-hide"
    >
      <Container
        v-for="day in settings.daily"
        :key="day"
        :class="[
          'daily-card relative w-full h-[16rem] p-4 transition group flex flex-col items-stretch',
          day <= current
            ? 'opacity-50'
            : day > (canRescue ? current + 1 : current)
              ? ''
              : theme.grayscale
                ? 'hover:bg-white/10 hover:ring-white/50'
                : 'hover:bg-main/10 hover:ring-main/50',
        ]"
      >
        <div
          v-if="day > (canRescue ? current + 1 : current)"
          class="absolute top-0 left-0 w-full h-full flex items-center justify-center z-50 bg-from/70"
        >
          <Lock class="w-10 h-10" />
        </div>
        <Container
          :class="[
            'bg-transparent !ring-0 text-left truncate p-0 text-sm font-bold transition-colors',
            day <= current || day > (canRescue ? current + 1 : current)
              ? ''
              : theme.grayscale
                ? 'group-hover:bg-white/10 group-hover:text-white'
                : 'group-hover:bg-main/10 group-hover:text-main',
          ]"
        >
          Dia {{ day }}
        </Container>
        <div class="flex-1 flex items-center justify-center">
          <img
            :src="`./images/daily${day <= current ? 'rescued' : ''}.png`"
            class="size-24 object-contain"
          />
        </div>
        <button
          :class="[
            'flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-bold bg-white/[0.025] ring-1 ring-white/5 transition',
            day <= current || day > (canRescue ? current + 1 : current)
              ? 'cursor-default'
              : 'cursor-pointer ' +
                (theme.grayscale
                  ? 'hover:bg-white hover:text-from hover:ring-white'
                  : 'hover:bg-main hover:text-mainText hover:ring-main'),
          ]"
          @click="day > current ? rescue(day) : null"
        >
          {{ day <= current ? "Resgatado" : "Resgatar" }}
        </button>
      </Container>
    </div>
  </div>
</template>
