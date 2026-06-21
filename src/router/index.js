import { createRouter, createWebHashHistory } from "vue-router";
import Home from "@views/Home.vue";
import Premium from "@views/Premium.vue";
import Propertys from "@views/Propertys.vue";
import Store from "@views/Store.vue";
import Battlepass from "@views/Battlepass.vue";
import BoxesDetails from "@views/BoxesDetails.vue";
import Boxes from "@views/Boxes.vue";
import Marketplace from "@views/Marketplace.vue";
import MarketplaceCreate from "@views/MarketplaceCreate.vue";
import MarketplaceAnnounce from "@views/MarketplaceAnnounce.vue";
import Statistics from "@views/Statistics.vue";
import Ranking from "@views/Ranking.vue";
import Daily from "@views/Daily.vue";
import Code from "@views/Code.vue";
import Furnitures from "@/views/Furnitures.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Premium", name: "Premium", component: Premium },
  { path: "/Propertys", name: "Propertys", component: Propertys },
  { path: "/Store", name: "Store", component: Store },
  { path: "/Furnitures", name: "Furnitures", component: Furnitures },
  { path: "/Battlepass", name: "Battlepass", component: Battlepass },
  {
    path: "/Boxes/:id",
    name: "BoxesDetails",
    component: BoxesDetails,
    meta: { route: "Boxes" },
  },
  { path: "/Boxes", name: "Boxes", component: Boxes },
  { path: "/Marketplace", name: "Marketplace", component: Marketplace },
  {
    path: "/Marketplace/Create",
    name: "MarketplaceCreate",
    component: MarketplaceCreate,
    meta: { route: "Marketplace" },
  },
  {
    path: "/Marketplace/Announce",
    name: "MarketplaceAnnounce",
    component: MarketplaceAnnounce,
    meta: { route: "Marketplace" },
  },
  { path: "/Statistics", name: "Statistics", component: Statistics },
  { path: "/Ranking", name: "Ranking", component: Ranking },
  { path: "/Daily", name: "Daily", component: Daily },
  { path: "/Code", name: "Code", component: Code },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
