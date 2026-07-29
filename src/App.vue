<script setup>
import { computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";

import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import { tooltip as vTooltip } from "@directives/tooltip";
import { registerTheme } from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";
import { formatString } from "@utils/formatString";

import Loading from "@components/Loading.vue";
import MenuLink from "@components/MenuLink.vue";
import Toasts from "@components/Toasts.vue";
import Tooltip from "@components/Tooltip.vue";

import Grid from "@icons/Grid.vue";
import Star from "@icons/Star.vue";
import Home from "@icons/Home.vue";
import Bag from "@icons/Bag.vue";
import Battlepass from "@icons/Battlepass.vue";
import Box from "@icons/Box.vue";
import Cart from "@icons/Cart.vue";
import Trophy from "@icons/Trophy.vue";
import Chart from "@icons/Chart.vue";
import Gift from "@icons/Gift.vue";
import Barcode from "@icons/Barcode.vue";
import Kills from "@icons/Kills.vue";
import Skins from "@icons/Skins.vue";
import Map from "@icons/Map.vue";
import Settings from "@icons/Settings.vue";
import Logout from "@icons/Logout.vue";
import Furniture from "@icons/Furniture.vue";
import Tutorials from "@icons/Tutorials.vue";
import Close from "@icons/Close.vue";

const router = useRouter();
const settings = useSettingsStore();

const primaryMenu = computed(() => [
  { icon: Grid, title: "Início", name: "Home", enabled: true },
  { icon: Star, title: "Premium", name: "Premium", enabled: theme.value.menus?.premium },
  { icon: Home, title: "Propriedades", name: "Propertys", enabled: theme.value.menus?.propertys },
  { icon: Bag, title: "Loja", name: "Store", enabled: theme.value.menus?.store },
  { icon: Furniture, title: "Móveis", name: "Furnitures", enabled: theme.value.menus?.furnitures },
  { icon: Battlepass, title: "Passe", name: "Battlepass", enabled: theme.value.menus?.battlepass },
  { icon: Box, title: "Caixas", name: "Boxes", enabled: theme.value.menus?.boxes },
  { icon: Cart, title: "Mercado", name: "Marketplace", enabled: theme.value.menus?.marketplace },
]);

const activityMenu = computed(() => [
  { icon: Trophy, title: "Ranking", name: "Ranking", enabled: theme.value.menus?.ranking },
  { icon: Chart, title: "Estatísticas", name: "Statistics", enabled: theme.value.menus?.statistics },
  { icon: Gift, title: "Diária", name: "Daily", enabled: theme.value.menus?.daily },
  { icon: Barcode, title: "Código", name: "Code", enabled: theme.value.menus?.code },
]);

const gameMenu = computed(() => [
  { icon: Kills, title: "Skins", action: "Skinweapon", enabled: theme.value.menus?.skinweapon },
  { icon: Skins, title: "HUD", action: "Hud", enabled: theme.value.menus?.hud },
  { icon: Tutorials, title: "Tutoriais", action: "Tutorials", enabled: theme.value.menus?.tutorials },
  { icon: Map, title: "Mapa", action: "Map", enabled: theme.value.menus?.map },
  { icon: Settings, title: "Configurações", action: "Settings", enabled: theme.value.menus?.settings },
]);

const navigation = computed(() => [
  ...primaryMenu.value.filter((item) => item.enabled),
  ...activityMenu.value.filter((item) => item.enabled),
]);

const loadConfig = async () => {
  settings.loading = true;
  fetchNui("Config")
    .then((data) => {
      if (!data) return;
      const {
        Levels,
        HomeBoxes,
        Premium,
        Propertys,
        Store,
        Furnitures,
        Battlepass: battlepass,
        Boxes,
        MarketplaceTax,
        Daily,
      } = data;
      settings.levels = Levels;
      settings.homeBoxes = HomeBoxes;
      settings.premium = Premium.map((entry) =>
        Array.isArray(entry.Selectables) && entry.Selectables.length !== 0
          ? {
              ...entry,
              Selectables: entry.Selectables.map(({ Name, Options }) => ({
                Name,
                Options: formatString(Options, "{{Index}}", "{{Name}}", true),
              })),
            }
          : {
              Name: entry.Name,
              Image: entry.Image,
              Permission: entry.Permission,
              Price: entry.Price,
              Discount: entry.Discount,
              Duration: entry.Duration,
              Rewards: entry.Rewards,
            },
      );
      settings.propertys.list = Propertys;
      settings.propertys.categories = [
        ...new Set(
          settings.propertys.list
            .map((entry) => entry.Category)
            .filter((entry) => typeof entry === "string" && entry.trim() !== ""),
        ),
      ].sort((a, b) => a.localeCompare(b));
      if (settings.propertys.categories.length > 0) {
        settings.propertys.categories.unshift("Todas");
        settings.propertys.activeCategory = "Todas";
      }
      settings.store.list = Store.List;
      settings.store.categories = [
        ...new Set(
          settings.storeList
            .map((entry) => entry.Category)
            .filter((entry) => typeof entry === "string" && entry.trim() !== ""),
        ),
      ].sort((a, b) => a.localeCompare(b));
      if (settings.store.categories.length > 0) {
        if (Store.All) {
          settings.store.categories.unshift("Todos");
          settings.store.activeCategory = "Todos";
        } else {
          settings.store.activeCategory = settings.store.categories[0] || "";
        }
      }
      settings.furnitures.list = Furnitures.List;
      settings.furnitures.categories = [
        ...new Set(
          settings.furnituresList
            .map((entry) => entry.Category)
            .filter((entry) => typeof entry === "string" && entry.trim() !== ""),
        ),
      ].sort((a, b) => a.localeCompare(b));
      if (settings.furnitures.categories.length > 0) {
        if (Furnitures.All) {
          settings.furnitures.categories.unshift("Todos");
          settings.furnitures.activeCategory = "Todos";
        } else {
          settings.furnitures.activeCategory =
            settings.furnitures.categories[0] || "";
        }
      }
      settings.battlepass.necessary = battlepass.Necessary;
      settings.battlepass.price = battlepass.Price;
      settings.battlepass.finish = battlepass.Finish;
      settings.battlepass.free = battlepass.Free.map((entry) => ({
        ...entry,
        Data: theme.value.items[entry.Item],
      }));
      settings.battlepass.premium = battlepass.Premium.map((entry) => ({
        ...entry,
        Data: theme.value.items[entry.Item],
      }));
      settings.boxes = Boxes;
      settings.marketplaceTax = MarketplaceTax;
      settings.daily = Daily;
    })
    .finally(() => (settings.loading = false));
};

useNuiEvent("Open", () => {
  router.push({ name: "Home" });
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((avatar) => {
    if (avatar) settings.player.Avatar = avatar;
  });
});
useNuiEvent("Notify", ({ Title, Message, Type }) => {
  notify({ type: Type, title: Title, text: Message });
});
useNuiEvent("UpdateConfig", loadConfig);
useNuiEvent("Close", () => (settings.display = false));

useKeyboard("Escape", () => {
  fetchNui("Close");
  settings.display = false;
});

watch(
  () => settings.display,
  () => settings.hideTooltip(),
);

onMounted(async () => {
  settings.loading = true;
  await registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    common: { rgb: true, default: "#6fc66a" },
    rare: { rgb: true, default: "#6ac6c5" },
    epic: { rgb: true, default: "#c66a75" },
    legendary: { rgb: true, default: "#c6986a" },
    items: { variable: "items", default: {} },
    currency: { variable: "currency", default: "$" },
    pause: {
      variable: "menus",
      default: {
        tutorials: true,
        premium: true,
        propertys: true,
        store: true,
        furnitures: true,
        battlepass: true,
        boxes: true,
        marketplace: true,
        skinweapon: true,
        ranking: true,
        daily: true,
        code: true,
        map: true,
        settings: true,
        hud: true,
        disconnect: true,
      },
    },
  });
  loadConfig();
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Toasts />
    <Transition name="fade">
      <div
        v-if="settings.display"
        class="pause-backdrop absolute inset-0 pointer-events-none"
      ></div>
    </Transition>

    <Transition name="panel">
      <section
        v-if="settings.display"
        class="pause-window relative w-[99rem] h-[57rem] flex flex-col overflow-hidden"
      >
        <Loading v-if="settings.loading" text="Carregando dados." />
        <template v-else>
          <div class="absolute top-4 right-4 z-50 flex items-center gap-3">
            <span class="text-[0.6rem] uppercase tracking-[0.16em] text-white/25">
              ESC para fechar
            </span>
            <button
              v-tooltip="'Fechar menu'"
              class="size-9 flex items-center justify-center rounded-md bg-to ring-1 ring-white/10 text-white/35 hover:text-white hover:bg-white/[0.07] transition-colors"
              @click="settings.close('Close')"
            >
              <Close class="size-4" />
            </button>
          </div>

          <main class="relative flex-1 min-h-0">
            <div class="absolute inset-0 px-6 pt-6 pb-3">
              <div class="relative size-full">
                <router-view v-slot="{ Component }">
                  <Transition name="fade">
                    <component :is="Component" class="absolute inset-0 size-full" />
                  </Transition>
                </router-view>
              </div>
            </div>
          </main>

          <footer class="h-[5.25rem] min-h-[5.25rem] flex items-center justify-center px-6 pb-5">
            <nav class="pause-dock h-14 flex items-stretch px-2">
              <MenuLink
                v-for="item in navigation"
                :key="item.name"
                :icon="item.icon"
                :title="item.title"
                :name="item.name"
                icon-only
              />
              <MenuLink
                v-for="item in gameMenu.filter((entry) => entry.enabled)"
                :key="item.action"
                :icon="item.icon"
                :title="item.title"
                as="button"
                icon-only
                @click="settings.close(item.action)"
              />
              <MenuLink
                v-if="theme.menus?.disconnect"
                :icon="Logout"
                title="Desconectar"
                as="button"
                icon-only
                danger
                @click="settings.close('Disconnect')"
              />
            </nav>
          </footer>
        </template>
      </section>
    </Transition>
    <Tooltip />
  </div>
</template>
