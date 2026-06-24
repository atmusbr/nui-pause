<script setup>
import { watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import { registerTheme } from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";
import { formatString } from "@utils/formatString";
import { formatNumber, formatWeight } from "@utils/formatNumber";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import MenuLink from "@components/MenuLink.vue";
import Toasts from "@components/Toasts.vue";
import Tooltip from "@components/Tooltip.vue";
import Logo from "@icons/Logo.vue";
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

const router = useRouter();
const settings = useSettingsStore();

const rarity = {
  common: "Comum",
  rare: "Raro",
  epic: "Épico",
  legendary: "Lendário",
};
const format = formatNumber;
const weight = (item) => formatWeight((item.Amount || 1) * item.Data.Weight);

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
        Battlepass: Bp,
        Boxes,
        MarketplaceTax,
        Daily,
      } = data;
      settings.levels = Levels;
      settings.homeBoxes = HomeBoxes;
      settings.premium = Premium.map((e) =>
        Array.isArray(e.Selectables) && e.Selectables.length !== 0
          ? {
              ...e,
              Selectables: e.Selectables.map(({ Name, Options }) => ({
                Name,
                Options: formatString(Options, "{{Index}}", "{{Name}}", true),
              })),
            }
          : {
              Name: e.Name,
              Image: e.Image,
              Permission: e.Permission,
              Price: e.Price,
              Discount: e.Discount,
              Duration: e.Duration,
              Rewards: e.Rewards,
            },
      );
      settings.propertys.list = Propertys;
      settings.propertys.categories = [
        ...new Set(
          settings.propertys.list
            .map((e) => e.Category)
            .filter((e) => typeof e === "string" && e.trim() !== ""),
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
            .map((e) => e.Category)
            .filter((e) => typeof e === "string" && e.trim() !== ""),
        ),
      ].sort((a, b) => a.localeCompare(b));
      if (settings.store.categories.length > 0) {
        if (Store.All) {
          settings.store.categories.unshift("Todos");
          settings.store.activeCategory = "Todos";
        } else if (settings.store.categories.length > 0) {
          settings.store.activeCategory = settings.store.categories[0] || "";
        }
      }
      settings.furnitures.list = Furnitures.List;
      settings.furnitures.categories = [
        ...new Set(
          settings.furnituresList
            .map((e) => e.Category)
            .filter((e) => typeof e === "string" && e.trim() !== ""),
        ),
      ].sort((a, b) => a.localeCompare(b));
      if (settings.furnitures.categories.length > 0) {
        if (Furnitures.All) {
          settings.furnitures.categories.unshift("Todos");
          settings.furnitures.activeCategory = "Todos";
        } else if (settings.furnitures.categories.length > 0) {
          settings.furnitures.activeCategory =
            settings.furnitures.categories[0] || "";
        }
      }
      settings.battlepass.necessary = Bp.Necessary;
      settings.battlepass.price = Bp.Price;
      settings.battlepass.finish = Bp.Finish;
      settings.battlepass.free = Bp.Free.map((e) => ({
        ...e,
        Data: theme.value.items[e.Item],
      }));
      settings.battlepass.premium = Bp.Premium.map((e) => ({
        ...e,
        Data: theme.value.items[e.Item],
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
  fetchNui("Avatar", undefined, "mugshot").then((e) => {
    if (e) settings.player.Avatar = e;
  });
});
useNuiEvent("Notify", (payload) => {
  const { Title, Message, Type } = payload;
  notify({ type: Type, title: Title, text: Message });
});
useNuiEvent("UpdateConfig", () => {
  loadConfig();
});
useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyboard("Escape", () => {
  fetchNui("Close");
  settings.display = false;
});

watch(
  () => settings.display,
  () => {
    settings.hideItemTooltip();
  },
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
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Logo
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Logo
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Logo
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
          <Logo
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          ></div>
        </div>
      </div>
    </Transition>
    <Transition name="zoom">
      <div
        v-if="settings.display"
        class="relative w-[87rem] h-[51rem] rounded-2xl shadow-md p-10 flex flex-col gap-10 bg-from/90 ring-1 ring-white/10"
      >
        <Loading v-if="settings.loading" text="Carregando dados." />
        <template v-else>
          <div class="flex-1 overflow-hidden relative">
            <router-view v-slot="{ Component }">
              <Transition name="fade">
                <component
                  :is="Component"
                  class="absolute top-0 left-0 size-full"
                />
              </Transition>
            </router-view>
          </div>
          <Container class="mx-auto h-16 min-h-16 px-6 flex items-center gap-5">
            <MenuLink :icon="Grid" title="Página Inicial" name="Home" />
            <MenuLink
              v-if="theme.menus?.premium"
              :icon="Star"
              title="Premium"
              name="Premium"
            />
            <MenuLink
              v-if="theme.menus?.propertys"
              :icon="Home"
              title="Propriedades"
              name="Propertys"
            />
            <MenuLink
              v-if="theme.menus?.store"
              :icon="Bag"
              title="Loja"
              name="Store"
            />
            <MenuLink
              v-if="theme.menus?.furnitures"
              :icon="Furniture"
              title="Móveis"
              name="Furnitures"
            />
            <MenuLink
              v-if="theme.menus?.battlepass"
              :icon="Battlepass"
              title="Passe de Batalha"
              name="Battlepass"
            />
            <MenuLink
              v-if="theme.menus?.boxes"
              :icon="Box"
              title="Caixas"
              name="Boxes"
            />
            <MenuLink
              v-if="theme.menus?.marketplace"
              :icon="Cart"
              title="Marketplace"
              name="Marketplace"
            />
            <MenuLink
              v-if="theme.menus?.ranking"
              :icon="Trophy"
              title="Ranking"
              name="Ranking"
            />
            <MenuLink
              v-if="theme.menus?.statistics"
              :icon="Chart"
              title="Estatísticas"
              name="Statistics"
            />
            <MenuLink
              v-if="theme.menus?.daily"
              :icon="Gift"
              title="Recompensa Diária"
              name="Daily"
            />
            <MenuLink
              v-if="theme.menus?.code"
              :icon="Barcode"
              title="Resgatar Código"
              name="Code"
            />
            <MenuLink
              v-if="theme.menus?.skinweapon"
              :icon="Kills"
              title="Skins"
              as="button"
              @click="settings.close('Skinweapon')"
            />
            <MenuLink
              v-if="theme.menus?.hud"
              :icon="Skins"
              title="Personalizar HUD"
              as="button"
              @click="settings.close('Hud')"
            />
            <MenuLink
              v-if="theme.menus?.map"
              :icon="Map"
              title="Mapa"
              as="button"
              @click="settings.close('Map')"
            />
            <MenuLink
              v-if="theme.menus?.settings"
              :icon="Settings"
              title="Configurações"
              as="button"
              @click="settings.close('Settings')"
            />
            <MenuLink
              v-if="theme.menus?.disconnect"
              :icon="Logout"
              title="Sair"
              as="button"
              @click="settings.close('Disconnect')"
            />
          </Container>
        </template>
      </div>
    </Transition>
    <Tooltip
      :visible="settings.display && settings.tooltip.visible"
      :mouseX="settings.tooltip.mouseX"
      :mouseY="settings.tooltip.mouseY"
    >
      <div v-if="settings.tooltip.item">
        <h3 class="text-lg font-semibold">
          {{ settings.tooltip.item.Data.Name }}
        </h3>
        <p
          v-if="settings.tooltip.item.Data.Description"
          class="text-white/50 text-xs mt-1"
          v-html="settings.tooltip.item.Data.Description"
        ></p>
        <div class="border-t border-white/10 my-3"></div>
        <div class="text-xs space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-white/50">Quantidade:</span>
            <span>x{{ format(settings.tooltip.item.Amount) }}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-white/50">Peso:</span>
            <span>{{ weight(settings.tooltip.item) }} Kg</span>
          </div>
          <div
            v-if="
              settings.tooltip.item.Data.Economy &&
              settings.tooltip.item.Data.Economy > 0
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Economia:</span>
            <span
              >{{ theme.currency
              }}{{ format(settings.tooltip.item.Data.Economy) }}</span
            >
          </div>
          <div
            v-if="
              settings.tooltip.item.Data.Rarity &&
              rarity[settings.tooltip.item.Data.Rarity]
            "
            class="flex items-center justify-between gap-2"
          >
            <span class="text-white/50">Raridade:</span>
            <span
              :class="{
                'text-common': 'common' == settings.tooltip.item.Data.Rarity,
                'text-rare': 'rare' == settings.tooltip.item.Data.Rarity,
                'text-epic': 'epic' == settings.tooltip.item.Data.Rarity,
                'text-legendary':
                  'legendary' == settings.tooltip.item.Data.Rarity,
              }"
            >
              {{ rarity[settings.tooltip.item.Data.Rarity] }}
            </span>
          </div>
        </div>
      </div>
    </Tooltip>
  </div>
</template>
