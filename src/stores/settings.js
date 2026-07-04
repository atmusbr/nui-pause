import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { theme } from "@stores/theme";
import fetchNui from "@utils/fetchNui";

export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const loading = ref(false);
  const player = ref({
    Avatar: "",
    Passport: 0,
    Name: "",
    Blood: "",
    Medic: false,
    Playing: "",
    Bank: 0,
    Gemstone: 0,
  });
  const levels = ref([]);
  const homeBoxes = ref([]);
  const premium = ref([]);
  const propertys = ref({ categories: [], activeCategory: "", list: [] });
  const store = ref({ categories: [], activeCategory: "", list: {} });
  const furnitures = ref({ categories: [], activeCategory: "", list: {} });
  const battlepass = ref({
    necessary: 0,
    price: 0,
    finish: 0,
    free: [],
    premium: [],
  });
  const boxes = ref([]);
  const marketplaceTax = ref(0);
  const daily = ref(0);
  const tooltip = ref({ display: false, position: { x: 0, y: 0 }, item: null });

  // Junta a lista crua da loja com os metadados de item do tema.
  const storeList = computed(() =>
    Object.entries(store.value.list)
      .map(([key, val]) => {
        if (theme.value.items && theme.value.items[key])
          return { Key: key, ...theme.value.items[key], ...val };
      })
      .filter(Boolean),
  );
  const furnituresList = computed(() =>
    Object.entries(furnitures.value.list)
      .map(([key, val]) => {
        if (theme.value.items && theme.value.items[key])
          return { Key: key, ...theme.value.items[key], ...val };
      })
      .filter(Boolean),
  );

  // Promoções (itens com desconto), repetidas até preencher ao menos 5 slides.
  const sales = computed(() => {
    const discounted = storeList.value.filter(
      (i) => typeof i.Discount === "number" && i.Discount < 1,
    );
    if (!discounted || discounted.length <= 0) return [];
    const list = [...discounted];
    let n = 0;
    while (list.length < 5 && n < 10) {
      list.push(...discounted.map((x) => ({ ...x })));
      n++;
    }
    return list.slice(0, Math.max(list.length, 5));
  });

  const filteredStore = computed(() =>
    store.value.activeCategory === "Todos" || store.value.categories.length <= 0
      ? storeList.value
      : storeList.value.filter(
          (i) => i.Category === store.value.activeCategory,
        ),
  );

  const filteredFurnitures = computed(() =>
    furnitures.value.activeCategory === "Todos" ||
    furnitures.value.categories.length <= 0
      ? furnituresList.value
      : furnituresList.value.filter(
          (i) => i.Category === furnitures.value.activeCategory,
        ),
  );

  return {
    display,
    loading,
    player,
    levels,
    homeBoxes,
    premium,
    propertys,
    store,
    furnitures,
    battlepass,
    boxes,
    marketplaceTax,
    daily,
    tooltip,
    storeList,
    furnituresList,
    sales,
    filteredStore,
    filteredFurnitures,
    showTooltip: (event, item) => {
      const itemName = item.Item.split("-")[0];
      if (!itemName) return null;

      const itemData = theme.value.items[itemName];
      if (!itemData) return;

      tooltip.value.display = true;
      tooltip.value.position.x = event.clientX;
      tooltip.value.position.y = event.clientY;
      tooltip.value.item = { ...item, Data: itemData };
    },
    hideTooltip: () => {
      tooltip.value.display = false;
      tooltip.value.item = null;
    },
    updateTooltipPosition: (event) => {
      if (tooltip.value.display) {
        tooltip.value.position.x = event.clientX;
        tooltip.value.position.y = event.clientY;
      }
    },
    close: (action) => {
      fetchNui(action || "Close");
      display.value = false;
    },
  };
});
