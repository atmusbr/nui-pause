/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara
 * `SendNUIMessage`. Este módulo simula tudo isso.
 *
 * Em produção (`vite build`) vira código morto e some do bundle.
 * Dentro do CEF do FiveM (`window.invokeNative` existe) não ativa.
 *
 * Itens NÃO são mockados: o `theme.json` do CDN já traz `items` (Name/Index/
 * Weight/Economy/Rarity), `groups`, `pause` (menus) e `currency`. O Config
 * abaixo são DADOS REAIS do jogo — só referencia keys reais de itens.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  // ── 1) Stub resource name ───────────────────────────────────────────────────
  if (typeof window.GetParentResourceName !== "function")
    window.GetParentResourceName = () => "pause";

  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const NOW_S = Math.floor(Date.now() / 1000);

  // ── Config: dump real do jogo ───────────────────────────────────────────────
  const MOCK_CONFIG = {
    Battlepass: {
      Finish: 2592000,
      Free: [
        { Amount: 1000, Item: "dollar" },
        { Amount: 1000, Item: "dollar" },
        { Amount: 1000, Item: "dollar" },
        { Amount: 1, Item: "repairkit01" },
        { Amount: 1, Item: "repairkit02" },
        { Amount: 1, Item: "repairkit03" },
        { Amount: 1000, Item: "dollar" },
        { Amount: 1250, Item: "dollar" },
        { Amount: 1500, Item: "dollar" },
        { Amount: 1750, Item: "dollar" },
        { Amount: 1, Item: "medkit" },
        { Amount: 3, Item: "bandage" },
        { Amount: 3, Item: "analgesic" },
        { Amount: 5, Item: "gauze" },
        { Amount: 1, Item: "medicalkey" },
        { Amount: 1, Item: "utilkey" },
        { Amount: 3, Item: "toolbox" },
        { Amount: 1, Item: "advtoolbox" },
        { Amount: 1, Item: "adrenalineplus" },
        { Amount: 100, Item: "plastic" },
        { Amount: 100, Item: "glass" },
        { Amount: 100, Item: "rubber" },
        { Amount: 100, Item: "aluminum" },
        { Amount: 100, Item: "copper" },
        { Amount: 1, Item: "television" },
        { Amount: 1, Item: "safependrive" },
        { Amount: 1, Item: "goldenjug" },
      ],
      Necessary: 500,
      Premium: [
        { Amount: 2500, Item: "dollar" },
        { Amount: 2750, Item: "dollar" },
        { Amount: 3000, Item: "dollar" },
        { Amount: 1, Item: "repairkit01" },
        { Amount: 1, Item: "repairkit02" },
        { Amount: 1, Item: "repairkit03" },
        { Amount: 1, Item: "repairkit04" },
        { Amount: 3, Item: "toolbox" },
        { Amount: 3, Item: "advtoolbox" },
        { Amount: 2500, Item: "dollar" },
        { Amount: 2750, Item: "dollar" },
        { Amount: 3000, Item: "dollar" },
        { Amount: 1, Item: "backpackp" },
        { Amount: 3, Item: "adrenalineplus" },
        { Amount: 3, Item: "diagram" },
        { Amount: 3, Item: "diagram" },
        { Amount: 225, Item: "plastic" },
        { Amount: 225, Item: "glass" },
        { Amount: 225, Item: "rubber" },
        { Amount: 225, Item: "aluminum" },
        { Amount: 225, Item: "copper" },
        { Amount: 1, Item: "goldenleopard" },
        { Amount: 1, Item: "goldenlion" },
        { Amount: 1, Item: "goldenjug" },
        { Amount: 1, Item: "moneywash" },
      ],
      Price: 10000,
    },
    Boxes: [
      {
        Discount: 0.75,
        Id: 1,
        Image: "plushes",
        Name: "Caixa de Pelúcias",
        Price: 10000,
        Rewards: [
          {
            Amount: 1,
            Chance: 5,
            Id: 1,
            Image: "plush_caquinha",
            Item: "plush_caquinha",
            Name: "Caquinha",
          },
          {
            Amount: 1,
            Chance: 5,
            Id: 2,
            Image: "plush_caquinho",
            Item: "plush_caquinho",
            Name: "Caquinho",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 3,
            Image: "plush_pixie",
            Item: "plush_pixie",
            Name: "Fada Rosa",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 4,
            Image: "plush_pixie2",
            Item: "plush_pixie2",
            Name: "Fada Roxa",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 5,
            Image: "plush_pixie3",
            Item: "plush_pixie3",
            Name: "Fada Lilás",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 6,
            Image: "plush_pixie4",
            Item: "plush_pixie4",
            Name: "Fada Laranja",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 7,
            Image: "plush_pixie5",
            Item: "plush_pixie5",
            Name: "Fada Verde",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 8,
            Image: "plush_pixie6",
            Item: "plush_pixie6",
            Name: "Fada Amarela",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 9,
            Image: "plush_baby",
            Item: "plush_baby",
            Name: "Dragão Roxo",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 10,
            Image: "plush_baby2",
            Item: "plush_baby2",
            Name: "Dragão Azul",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 11,
            Image: "plush_baby3",
            Item: "plush_baby3",
            Name: "Dragão Rosa",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 12,
            Image: "plush_baby4",
            Item: "plush_baby4",
            Name: "Dragão Verde",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 13,
            Image: "plush_baby5",
            Item: "plush_baby5",
            Name: "Dragão Laranja",
          },
          {
            Amount: 1,
            Chance: 75,
            Id: 14,
            Image: "plush_baby6",
            Item: "plush_baby6",
            Name: "Dragão Preto",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 15,
            Image: "plush_britishcat",
            Item: "plush_britishcat",
            Name: "Gato Britânico",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 16,
            Image: "plush_munchkincat",
            Item: "plush_munchkincat",
            Name: "Gato Munchkin",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 17,
            Image: "plush_siamescat",
            Item: "plush_siamescat",
            Name: "Gato Siamês",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 18,
            Image: "plush_blackcat",
            Item: "plush_blackcat",
            Name: "Gato Preto",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 19,
            Image: "plush_husky",
            Item: "plush_husky",
            Name: "Husky",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 20,
            Image: "plush_chowchow",
            Item: "plush_chowchow",
            Name: "Chowchow",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 21,
            Image: "plush_sharpei",
            Item: "plush_sharpei",
            Name: "Sharpei",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 22,
            Image: "plush_pug",
            Item: "plush_pug",
            Name: "Pug",
          },
          {
            Amount: 1,
            Chance: 100,
            Id: 23,
            Image: "plush_spitz",
            Item: "plush_spitz",
            Name: "Spitz",
          },
          {
            Amount: 1,
            Chance: 50,
            Id: 24,
            Image: "plush_docinho",
            Item: "plush_docinho",
            Name: "Docinho",
          },
          {
            Amount: 1,
            Chance: 50,
            Id: 25,
            Image: "plush_florzinha",
            Item: "plush_florzinha",
            Name: "Florzinha",
          },
          {
            Amount: 1,
            Chance: 50,
            Id: 26,
            Image: "plush_lindinha",
            Item: "plush_lindinha",
            Name: "Lindinha",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 27,
            Image: "plush_pokemon1",
            Item: "plush_pokemon1",
            Name: "Pikachu",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 28,
            Image: "plush_pokemon2",
            Item: "plush_pokemon2",
            Name: "Pidgey",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 29,
            Image: "plush_pokemon3",
            Item: "plush_pokemon3",
            Name: "Butterfree",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 30,
            Image: "plush_pokemon4",
            Item: "plush_pokemon4",
            Name: "Jigglypuff",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 31,
            Image: "plush_pokemon5",
            Item: "plush_pokemon5",
            Name: "Bulbasaur",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 32,
            Image: "plush_pokemon6",
            Item: "plush_pokemon6",
            Name: "Poliwhirl",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 33,
            Image: "plush_pokemon7",
            Item: "plush_pokemon7",
            Name: "Magikarp",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 34,
            Image: "plush_pokemon8",
            Item: "plush_pokemon8",
            Name: "Squirtle",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 35,
            Image: "plush_pokemon9",
            Item: "plush_pokemon9",
            Name: "Meowth",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 36,
            Image: "plush_pokemon10",
            Item: "plush_pokemon10",
            Name: "Psyduck",
          },
          {
            Amount: 1,
            Chance: 35,
            Id: 37,
            Image: "plush_pokemon11",
            Item: "plush_pokemon11",
            Name: "Charmander",
          },
          {
            Amount: 1,
            Chance: 1,
            Id: 38,
            Image: "plush_banguela_branco",
            Item: "plush_banguela_branco",
            Name: "Fúria da Luz",
          },
          {
            Amount: 1,
            Chance: 1,
            Id: 39,
            Image: "plush_banguela_preto",
            Item: "plush_banguela_preto",
            Name: "Banguela",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 2,
        Image: "gemstone",
        Name: "Caixa de Diamantes",
        Price: 550,
        Rewards: [
          {
            Amount: 250,
            Chance: 400,
            Id: 1,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 375,
            Chance: 250,
            Id: 2,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 500,
            Chance: 200,
            Id: 3,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 625,
            Chance: 150,
            Id: 4,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 750,
            Chance: 100,
            Id: 5,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 1000,
            Chance: 5,
            Id: 6,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 2000,
            Chance: 4,
            Id: 7,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 3000,
            Chance: 3,
            Id: 8,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 4000,
            Chance: 2,
            Id: 9,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 5000,
            Chance: 1,
            Id: 10,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 10000,
            Chance: 1,
            Id: 11,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
          {
            Amount: 20000,
            Chance: 1,
            Id: 12,
            Image: "gemstone",
            Item: "gemstone",
            Name: "Diamante",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 3,
        Image: "platinum",
        Name: "Caixa de Platinas",
        Price: 1100,
        Rewards: [
          {
            Amount: 1000,
            Chance: 300,
            Id: 1,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 1200,
            Chance: 200,
            Id: 2,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 1500,
            Chance: 175,
            Id: 3,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 1700,
            Chance: 150,
            Id: 4,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 2050,
            Chance: 100,
            Id: 5,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 2550,
            Chance: 5,
            Id: 6,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 3250,
            Chance: 4,
            Id: 7,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 4250,
            Chance: 3,
            Id: 8,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 5250,
            Chance: 2,
            Id: 9,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 7500,
            Chance: 1,
            Id: 10,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 10000,
            Chance: 1,
            Id: 11,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
          {
            Amount: 20000,
            Chance: 1,
            Id: 12,
            Image: "platinum",
            Item: "platinum",
            Name: "Platina",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 4,
        Image: "aluminum",
        Name: "Caixa de Alumínio",
        Price: 550,
        Rewards: [
          {
            Amount: 750,
            Chance: 500,
            Id: 1,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
          {
            Amount: 1000,
            Chance: 250,
            Id: 2,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
          {
            Amount: 1250,
            Chance: 200,
            Id: 3,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
          {
            Amount: 1500,
            Chance: 150,
            Id: 4,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
          {
            Amount: 1750,
            Chance: 100,
            Id: 5,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
          {
            Amount: 2500,
            Chance: 10,
            Id: 6,
            Image: "aluminum",
            Item: "aluminum",
            Name: "Alumínio",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 5,
        Image: "glass",
        Name: "Caixa de Vidro",
        Price: 550,
        Rewards: [
          {
            Amount: 750,
            Chance: 500,
            Id: 1,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
          {
            Amount: 1000,
            Chance: 250,
            Id: 2,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
          {
            Amount: 1250,
            Chance: 200,
            Id: 3,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
          {
            Amount: 1500,
            Chance: 150,
            Id: 4,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
          {
            Amount: 1750,
            Chance: 100,
            Id: 5,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
          {
            Amount: 2500,
            Chance: 10,
            Id: 6,
            Image: "glass",
            Item: "glass",
            Name: "Vidro",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 6,
        Image: "copper",
        Name: "Caixa de Cobre",
        Price: 550,
        Rewards: [
          {
            Amount: 750,
            Chance: 500,
            Id: 1,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
          {
            Amount: 1000,
            Chance: 250,
            Id: 2,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
          {
            Amount: 1250,
            Chance: 200,
            Id: 3,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
          {
            Amount: 1500,
            Chance: 150,
            Id: 4,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
          {
            Amount: 1750,
            Chance: 100,
            Id: 5,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
          {
            Amount: 2500,
            Chance: 10,
            Id: 6,
            Image: "copper",
            Item: "copper",
            Name: "Cobre",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 7,
        Image: "rubber",
        Name: "Caixa de Borracha",
        Price: 550,
        Rewards: [
          {
            Amount: 750,
            Chance: 500,
            Id: 1,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
          {
            Amount: 1000,
            Chance: 250,
            Id: 2,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
          {
            Amount: 1250,
            Chance: 200,
            Id: 3,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
          {
            Amount: 1500,
            Chance: 150,
            Id: 4,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
          {
            Amount: 1750,
            Chance: 100,
            Id: 5,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
          {
            Amount: 2500,
            Chance: 10,
            Id: 6,
            Image: "rubber",
            Item: "rubber",
            Name: "Borracha",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 8,
        Image: "plastic",
        Name: "Caixa de Plástico",
        Price: 550,
        Rewards: [
          {
            Amount: 750,
            Chance: 500,
            Id: 1,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
          {
            Amount: 1000,
            Chance: 250,
            Id: 2,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
          {
            Amount: 1250,
            Chance: 200,
            Id: 3,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
          {
            Amount: 1500,
            Chance: 150,
            Id: 4,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
          {
            Amount: 1750,
            Chance: 100,
            Id: 5,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
          {
            Amount: 2500,
            Chance: 10,
            Id: 6,
            Image: "plastic",
            Item: "plastic",
            Name: "Plástico",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 9,
        Image: "scrapmetal",
        Name: "Caixa de Sucata de Metal",
        Price: 550,
        Rewards: [
          {
            Amount: 350,
            Chance: 500,
            Id: 1,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
          {
            Amount: 500,
            Chance: 250,
            Id: 2,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
          {
            Amount: 750,
            Chance: 200,
            Id: 3,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
          {
            Amount: 1000,
            Chance: 150,
            Id: 4,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
          {
            Amount: 1250,
            Chance: 100,
            Id: 5,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
          {
            Amount: 1750,
            Chance: 10,
            Id: 6,
            Image: "scrapmetal",
            Item: "scrapmetal",
            Name: "Scrapmetal",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 10,
        Image: "box_rifle",
        Name: "Caixa de Rifle",
        Price: 1100,
        Rewards: [
          {
            Amount: 1,
            Chance: 500,
            Id: 1,
            Image: "WEAPON_COMPACTRIFLE",
            Item: "WEAPON_COMPACTRIFLE",
            Name: "AK Compact",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 2,
            Image: "WEAPON_CARBINERIFLE",
            Item: "WEAPON_CARBINERIFLE",
            Name: "M4A1",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 3,
            Image: "WEAPON_BULLPUPRIFLE",
            Item: "WEAPON_BULLPUPRIFLE",
            Name: "QBZ-95",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 4,
            Image: "WEAPON_BULLPUPRIFLE_MK2",
            Item: "WEAPON_BULLPUPRIFLE_MK2",
            Name: "L85",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 5,
            Image: "WEAPON_SPECIALCARBINE",
            Item: "WEAPON_SPECIALCARBINE",
            Name: "G36C",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 6,
            Image: "WEAPON_SPECIALCARBINE_MK2",
            Item: "WEAPON_SPECIALCARBINE_MK2",
            Name: "Sig Sauer 556",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 7,
            Image: "WEAPON_TACTICALRIFLE",
            Item: "WEAPON_TACTICALRIFLE",
            Name: "M16",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 8,
            Image: "WEAPON_HEAVYRIFLE",
            Item: "WEAPON_HEAVYRIFLE",
            Name: "Scar-H",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 9,
            Image: "WEAPON_ASSAULTRIFLE",
            Item: "WEAPON_ASSAULTRIFLE",
            Name: "AK-103",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 10,
            Image: "WEAPON_ASSAULTRIFLE_MK2",
            Item: "WEAPON_ASSAULTRIFLE_MK2",
            Name: "AK-102",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 11,
        Image: "box_smg",
        Name: "Caixa de SMG",
        Price: 825,
        Rewards: [
          {
            Amount: 1,
            Chance: 500,
            Id: 1,
            Image: "WEAPON_MICROSMG",
            Item: "WEAPON_MICROSMG",
            Name: "Uzi",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 2,
            Image: "WEAPON_MINISMG",
            Item: "WEAPON_MINISMG",
            Name: "Skorpion V61",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 3,
            Image: "WEAPON_SMG_MK2",
            Item: "WEAPON_SMG_MK2",
            Name: "Evo-3",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 4,
            Image: "WEAPON_GUSENBERG",
            Item: "WEAPON_GUSENBERG",
            Name: "Thompson",
          },
        ],
      },
      {
        Discount: 1.0,
        Id: 12,
        Image: "box_pistol",
        Name: "Caixa de Pistola",
        Price: 550,
        Rewards: [
          {
            Amount: 1,
            Chance: 500,
            Id: 1,
            Image: "WEAPON_PISTOL",
            Item: "WEAPON_PISTOL",
            Name: "M1911",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 2,
            Image: "WEAPON_PISTOL_MK2",
            Item: "WEAPON_PISTOL_MK2",
            Name: "FN Five Seven",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 3,
            Image: "WEAPON_HEAVYPISTOL",
            Item: "WEAPON_HEAVYPISTOL",
            Name: "Ati FX45",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 4,
            Image: "WEAPON_SNSPISTOL",
            Item: "WEAPON_SNSPISTOL",
            Name: "AMT 380",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 5,
            Image: "WEAPON_SNSPISTOL_MK2",
            Item: "WEAPON_SNSPISTOL_MK2",
            Name: "HK P7M10",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 6,
            Image: "WEAPON_VINTAGEPISTOL",
            Item: "WEAPON_VINTAGEPISTOL",
            Name: "M1922",
          },
          {
            Amount: 1,
            Chance: 500,
            Id: 7,
            Image: "WEAPON_PISTOL50",
            Item: "WEAPON_PISTOL50",
            Name: "Desert Eagle",
          },
        ],
      },
    ],
    Daily: 10,
    HomeBoxes: [1, 2, 3],
    Levels: [
      0, 270, 580, 940, 1350, 1820, 2360, 2980, 3690, 4500, 5440, 6520, 7760,
      9180, 10810, 12690, 14850, 17330, 20180, 23450, 27210, 31540, 36510,
      42230, 48810, 56370, 65060, 75060, 86550, 99999,
    ],
    MarketplaceTax: 0.03,
    Premium: [
      {
        Discount: 1.0,
        Duration: 2592000,
        Image: "gold",
        Name: "Ouro",
        Permission: "Ouro",
        Price: 20000,
        Rewards: [
          { Name: "R$5.000 a cada 30 minutos", Type: "Info" },
          { Name: "-5kg de mochila ao morrer", Type: "Info" },
          {
            Name: "30% de desconto em importados (Compra de carros)",
            Type: "Info",
          },
          { Name: "+60kg no limite a academia", Type: "Info" },
          { Name: "+25Kg de peso na mochila", Type: "Info" },
          { Name: "Bonificação nos empregos", Type: "Info" },
          { Name: "+8 no limite do armário", Type: "Info" },
          {
            Name: "Acumula com outros premiuns (Exceto descontos)",
            Type: "Info",
          },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Veículo Básico", Type: "Vehicle" },
          { Name: "Veículo Esportivo", Type: "Vehicle" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
        Selectables: [
          {
            Name: "Veículo Básico",
            Options: [
              { Index: "panto", Name: "Panto" },
              { Index: "brioso", Name: "Brioso" },
            ],
          },
          {
            Name: "Veículo Esportivo",
            Options: [
              { Index: "sultan", Name: "Sultan" },
              { Index: "sultanrs", Name: "Sultan RS" },
            ],
          },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Image: "silver",
        Name: "Prata",
        Permission: "Prata",
        Price: 14000,
        Rewards: [
          { Name: "R$3.000 a cada 30 minutos", Type: "Info" },
          { Name: "-15kg de mochila ao morrer", Type: "Info" },
          {
            Name: "15% de desconto em importados (Compra de carros)",
            Type: "Info",
          },
          { Name: "+40kg no limite a academia", Type: "Info" },
          { Name: "+15Kg de peso na mochila", Type: "Info" },
          { Name: "Bonificação nos empregos", Type: "Info" },
          { Name: "+6 no limite do armário", Type: "Info" },
          {
            Name: "Acumula com outros premiuns (Exceto descontos)",
            Type: "Info",
          },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Image: "bronze",
        Name: "Bronze",
        Permission: "Bronze",
        Price: 7000,
        Rewards: [
          { Name: "R$2.000 a cada 30 minutos", Type: "Info" },
          { Name: "-25kg de mochila ao morrer", Type: "Info" },
          {
            Name: "5% de desconto em importados (Compra de carros)",
            Type: "Info",
          },
          { Name: "+20kg no limite a academia", Type: "Info" },
          { Name: "+5Kg de peso na mochila", Type: "Info" },
          { Name: "Bonificação nos empregos", Type: "Info" },
          { Name: "+4 no limite do armário", Type: "Info" },
          {
            Name: "Acumula com outros premiuns (Exceto descontos)",
            Type: "Info",
          },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Group: "LSPD",
        Image: "police",
        Name: "Policial",
        Permission: "Policial",
        Price: 7000,
        Rewards: [
          { Name: "R$10.000 a cada 30 minutos", Type: "Info" },
          { Name: "+25Kg de peso na mochila", Type: "Info" },
          {
            Name: "Escolha um carro da lista (É removido assim que termina o premium)",
            Type: "Info",
          },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
        Selectables: [
          {
            Name: "Veículo",
            Options: [
              { Index: "NTPOLICE001", Name: "Golf PM" },
              { Index: "NTPOLICE002", Name: "G800 PM" },
              { Index: "NTPOLICE003", Name: "Puro Sangue PM" },
            ],
          },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Highlight: false,
        Image: "salary",
        Name: "Salário R$10.000",
        Permission: "Salario100",
        Price: 10000,
        Rewards: [
          { Name: "R$10.000 a cada 30 minutos", Type: "Info" },
          { Name: "Acumula com outros salários", Type: "Info" },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Highlight: false,
        Image: "salary",
        Name: "Salário R$7.500",
        Permission: "Salario75",
        Price: 7500,
        Rewards: [
          { Name: "R$7.500 a cada 30 minutos", Type: "Info" },
          { Name: "Acumula com outros salários", Type: "Info" },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Highlight: false,
        Image: "salary",
        Name: "Salário R$5.000",
        Permission: "Salario50",
        Price: 5000,
        Rewards: [
          { Name: "R$5.000 a cada 30 minutos", Type: "Info" },
          { Name: "Acumula com outros salários", Type: "Info" },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Highlight: false,
        Image: "salary",
        Name: "Salário R$2.500",
        Permission: "Salario25",
        Price: 2500,
        Rewards: [
          { Name: "R$2.500 a cada 30 minutos", Type: "Info" },
          { Name: "Acumula com outros salários", Type: "Info" },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
      {
        Discount: 1.0,
        Duration: 2592000,
        Highlight: false,
        Image: "cam",
        Name: "Câmera",
        Permission: "Camera",
        Price: 5000,
        Rewards: [
          { Name: "Utilização do comando /cam", Type: "Info" },
          { Name: "Válido por 30 dias", Type: "Info" },
          { Name: "Compra final — sem reembolsos", Type: "Info" },
        ],
      },
    ],
    Propertys: [
      {
        Category: "Fazenda",
        Coords: null,
        Discount: 0.8,
        Duration: 2592000,
        Image: "Fazenda01",
        Name: "Fazenda 01",
        Permission: "Fazenda01",
        Price: 40000,
        Rewards: [
          "Baú de 500kg",
          "Produção Aprimorada: O dobro na agricultura / drogas dentro da fazenda.",
          "Mesa de fabricação de drogas",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
      {
        Category: "Fazenda",
        Coords: null,
        Discount: 0.8,
        Duration: 2592000,
        Image: "Fazenda02",
        Name: "Fazenda 02",
        Permission: "Fazenda02",
        Price: 40000,
        Rewards: [
          "Baú de 500kg",
          "Produção Aprimorada: O dobro na agricultura / drogas dentro da fazenda.",
          "Mesa de fabricação de drogas",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
      {
        Category: "Fazenda",
        Coords: null,
        Discount: 0.8,
        Duration: 2592000,
        Image: "Fazenda03",
        Name: "Fazenda 03",
        Permission: "Fazenda03",
        Price: 40000,
        Rewards: [
          "Baú de 500kg",
          "Produção Aprimorada: O dobro na agricultura / drogas dentro da fazenda.",
          "Mesa de fabricação de drogas",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
      {
        Category: "Restaurante",
        Coords: null,
        Discount: 0.9,
        Duration: 2592000,
        Image: "Burgershot",
        Name: "Burgershot",
        Permission: "Burgershot",
        Price: 25000,
        Rewards: [
          "Garagem Pública",
          "Baú de 500kg",
          "Cardápio",
          "Bebidas",
          "Salários",
          "Controle de colaboradores através do menu F9 > Computador",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
      {
        Category: "Mansões",
        Coords: null,
        Discount: 0.8,
        Duration: 2592000,
        Image: "Mansao01",
        Name: "Michael",
        Permission: "Mansao01",
        Price: 35000,
        Rewards: [
          "Garagem Privativa",
          "Baú de 500kg",
          "Loja de Roupas",
          "Controle da residência através do menu F9 > Computador",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
      {
        Category: "Mansões",
        Coords: null,
        Discount: 0.8,
        Duration: 2592000,
        Image: "Mansao02",
        Name: "Franklin",
        Permission: "Mansao02",
        Price: 35000,
        Rewards: [
          "Garagem Privativa",
          "Baú de 500kg",
          "Loja de Roupas",
          "Controle da residência através do menu F9 > Computador",
          "Válido por 30 dias",
          "Compra final — sem reembolsos",
        ],
      },
    ],
    Store: {
      All: true,
      List: {
        a_c_cat_01: {
          Category: "Domésticos",
          Discount: 1.0,
          Price: 7000,
          Gift: true,
        },
        a_c_husky: { Category: "Domésticos", Discount: 1.0, Price: 7000 },
        a_c_poodle: { Category: "Domésticos", Discount: 1.0, Price: 7000 },
        a_c_pug: { Category: "Domésticos", Discount: 1.0, Price: 7000 },
        adrenalineplus: { Category: "Utilidades", Discount: 1.0, Price: 500 },
        ammobox: { Category: "Caixas", Discount: 1.0, Price: 3500 },
        autopilot: { Category: "Veículos", Discount: 0.9, Price: 5000 },
        backpackg: { Category: "Vestimentas", Discount: 1.0, Price: 5000 },
        backpackm: { Category: "Vestimentas", Discount: 1.0, Price: 3500 },
        backpackp: { Category: "Vestimentas", Discount: 1.0, Price: 2000 },
        change_passport: {
          Category: "Personagem",
          Discount: 1.0,
          Price: 20000,
        },
        diagram: { Category: "Utilidades", Discount: 1.0, Price: 500 },
        gemstone: { Category: "Utilidades", Discount: 1.0, Price: 1 },
        initialbox: { Category: "Caixas", Discount: 1.0, Price: 1500 },
        instagram: { Category: "Personagem", Discount: 1.0, Price: 260 },
        lockpickplus: { Category: "Utilidades", Discount: 1.0, Price: 2500 },
        mapgps: { Category: "Utilidades", Discount: 1.0, Price: 2000 },
        markers: { Category: "Grupos", Discount: 0.5, Price: 400, Gift: true },
        moneywash: { Category: "Lavagem", Discount: 1.0, Price: 5000 },
        namechange: { Category: "Utilidades", Discount: 1.0, Price: 1000 },
        premiumplate: { Category: "Veículos", Discount: 1.0, Price: 5000 },
        radiomhz: { Category: "Utilidades", Discount: 1.0, Price: 5000 },
        seatbelt: { Category: "Veículos", Discount: 1.0, Price: 5000 },
        securitycam: { Category: "Grupos", Discount: 0.5, Price: 5000 },
        sewingkit: { Category: "Utilidades", Discount: 1.0, Price: 2500 },
        skinshop: { Category: "Grupos", Discount: 1.0, Price: 25000 },
        tattooshop: { Category: "Grupos", Discount: 1.0, Price: 25000 },
        teddypack: { Category: "Vestimentas", Discount: 1.0, Price: 5000 },
        watercooler: { Category: "Utilidades", Discount: 0.5, Price: 3000 },
        weaponbox: { Category: "Caixas", Discount: 1.0, Price: 5000 },
      },
    },
  };

  // Finish vem como duração (s); converte pra timestamp absoluto (now + 30d).
  MOCK_CONFIG.Battlepass.Finish = NOW_S + MOCK_CONFIG.Battlepass.Finish;

  const PLAYER = {
    Passport: 1,
    Name: "Felipe Medeiros",
    Blood: "B-",
    Medic: 0,
    Playing: "1 Dia, 8 Horas, 5 Minutos, 11 Segundos",
    Bank: 476386198,
    Gemstone: 757865,
  };

  // Keys reais (existem no theme.json) p/ Home/Marketplace/Inventário.
  const MOCK_HOME = {
    Player: PLAYER,
    Experience: [
      ["Boosting", 0],
      ["Grime", 8],
      ["Caminhoneiro", 15],
      ["Desmanche", 0],
      ["Lixeiro", 340],
      ["Impound", 15],
      ["Lenhador", 49],
      ["Entregador de Jornal", 160],
      ["Empilhadeira", 749],
      ["Leiteiro", 0],
      ["Traficante", 90],
      ["Eletricista", 315],
      ["Minerador", 141],
      ["Taxista", 59],
      ["Transportador", 179],
      ["Agricultura", 0],
      ["Caçador", 0],
      ["Motorista", 272],
      ["Pescador", 130],
      ["Entregador", 246],
    ],
    Shopping: [
      { Index: "gemstone", Name: "Felipe Medeiros", Amount: 250 },
      { Index: "platinum", Name: "João Silva", Amount: 1000 },
      { Index: "aluminum", Name: "Maria Santos", Amount: 750 },
      { Index: "medkit", Name: "Felipe Medeiros", Amount: 1 },
      { Index: "bandage", Name: "Carlos Lima", Amount: 3 },
      { Index: "mapgps", Name: "Ana Oliveira", Amount: 1 },
      { Index: "lockpickplus", Name: "João Silva", Amount: 2 },
      { Index: "goldenjug", Name: "Felipe Medeiros", Amount: 1 },
      { Index: "radiomhz", Name: "Pedro Costa", Amount: 1 },
    ],
  };

  const MOCK_RANKING = [
    {
      Name: "Felipe Medeiros",
      Passport: 12345,
      Blood: "O+",
      LastLogin: NOW_S - 3600,
      Hours: 360000,
    },
    {
      Name: "João Silva",
      Passport: 54321,
      Blood: "A-",
      LastLogin: NOW_S - 7200,
      Hours: 280000,
    },
    {
      Name: "Maria Santos",
      Passport: 11111,
      Blood: "B+",
      LastLogin: NOW_S - 10800,
      Hours: 210000,
    },
    {
      Name: "Carlos Lima",
      Passport: 99999,
      Blood: "AB-",
      LastLogin: NOW_S - 86400,
      Hours: 185000,
    },
    {
      Name: "Ana Oliveira",
      Passport: 77777,
      Blood: "O-",
      LastLogin: NOW_S - 172800,
      Hours: 120000,
    },
    {
      Name: "Pedro Costa",
      Passport: 33333,
      Blood: "A+",
      LastLogin: NOW_S - 259200,
      Hours: 95000,
    },
    {
      Name: "Lucia Ferreira",
      Passport: 22222,
      Blood: "B-",
      LastLogin: NOW_S - 345600,
      Hours: 72000,
    },
    {
      Name: "Rafael Moura",
      Passport: 66666,
      Blood: "AB+",
      LastLogin: NOW_S - 432000,
      Hours: 45000,
    },
    {
      Name: "Sandra Pinto",
      Passport: 88888,
      Blood: "O+",
      LastLogin: NOW_S - 518400,
      Hours: 30000,
    },
    {
      Name: "Marcos Souza",
      Passport: 44444,
      Blood: "A-",
      LastLogin: NOW_S - 604800,
      Hours: 12000,
    },
  ];

  const MOCK_STATISTICS = {
    Message: null,
    Statistics: {
      Kills: 42,
      Deaths: 18,
      Logs: [
        {
          Killer: { Passport: 12345, Name: "Felipe Medeiros" },
          Victim: { Passport: 54321, Name: "João Silva" },
          Weapon: "WEAPON_PISTOL",
          Date: NOW_S - 3600,
        },
        {
          Killer: { Passport: 99999, Name: "Carlos Lima" },
          Victim: { Passport: 12345, Name: "Felipe Medeiros" },
          Weapon: "WEAPON_CARBINERIFLE",
          Date: NOW_S - 7200,
        },
        {
          Killer: { Passport: 12345, Name: "Felipe Medeiros" },
          Victim: { Passport: 11111, Name: "Maria Santos" },
          Weapon: "WEAPON_MICROSMG",
          Date: NOW_S - 10800,
        },
        {
          Killer: { Passport: 77777, Name: "Ana Oliveira" },
          Victim: { Passport: 12345, Name: "Felipe Medeiros" },
          Weapon: "WEAPON_SHOTGUN",
          Date: NOW_S - 14400,
        },
        {
          Killer: { Passport: 12345, Name: "Felipe Medeiros" },
          Victim: { Passport: 33333, Name: "Pedro Costa" },
          Weapon: "WEAPON_ASSAULTRIFLE",
          Date: NOW_S - 21600,
        },
        {
          Killer: { Passport: 12345, Name: "Felipe Medeiros" },
          Victim: { Passport: 22222, Name: "Lucia Ferreira" },
          Weapon: "WEAPON_SPECIALCARBINE",
          Date: NOW_S - 36000,
        },
        {
          Killer: { Passport: 66666, Name: "Rafael Moura" },
          Victim: { Passport: 12345, Name: "Felipe Medeiros" },
          Weapon: "WEAPON_SNIPERRIFLE",
          Date: NOW_S - 50400,
        },
      ],
    },
  };

  const MOCK_MARKETPLACE = [
    {
      Index: 1,
      Name: "Diamante",
      Image: "gemstone",
      Amount: 250,
      Price: 500,
      Passport: 54321,
    },
    {
      Index: 2,
      Name: "Platina",
      Image: "platinum",
      Amount: 1000,
      Price: 1100,
      Passport: 99999,
    },
    {
      Index: 3,
      Name: "Gazua ++",
      Image: "lockpickplus",
      Amount: 3,
      Price: 2000,
      Passport: 12345,
    },
    {
      Index: 4,
      Name: "Alumínio",
      Image: "aluminum",
      Amount: 750,
      Price: 800,
      Passport: 77777,
    },
    {
      Index: 5,
      Name: "Barra de Ouro",
      Image: "goldenjug",
      Amount: 1,
      Price: 15000,
      Passport: 33333,
    },
    {
      Index: 6,
      Name: "Kit Médico",
      Image: "medkit",
      Amount: 1,
      Price: 2500,
      Passport: 11111,
    },
    {
      Index: 7,
      Name: "Vidro",
      Image: "glass",
      Amount: 500,
      Price: 600,
      Passport: 22222,
    },
    {
      Index: 8,
      Name: "Bandagem",
      Image: "bandage",
      Amount: 50,
      Price: 1200,
      Passport: 66666,
    },
  ];

  const MOCK_INVENTORY = [
    { Key: "gemstone", Name: "Diamante", Image: "gemstone", Amount: 1200 },
    { Key: "bandage", Name: "Bandagem", Image: "bandage", Amount: 15 },
    { Key: "lockpickplus", Name: "Gazua ++", Image: "lockpickplus", Amount: 3 },
    { Key: "platinum", Name: "Platina", Image: "platinum", Amount: 800 },
    { Key: "aluminum", Name: "Alumínio", Image: "aluminum", Amount: 500 },
    { Key: "medkit", Name: "Kit Médico", Image: "medkit", Amount: 3 },
    { Key: "radiomhz", Name: "Rádio", Image: "radiomhz", Amount: 1 },
  ];

  // ── 2) Theme: usa o CDN como veio (items/groups/pause/currency/cores reais) ──
  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  // ── 3) Callbacks NUI ───────────────────────────────────────────────────────
  const ok = (label) => (b) => {
    console.log(`[mock] ${label}`, b);
    return true;
  };
  const noop = (label) => (b) => {
    console.log(`[mock] ${label}`, b);
    return {};
  };

  const callbacks = {
    // Dados
    Theme: () => getTheme(),
    Config: () => MOCK_CONFIG,
    Avatar: () => "",
    Home: () => MOCK_HOME,
    Premium: () => [null, null, 1296000], // 3º VIP ativo (15d restantes)
    Propertys: () => [null, 1296000, null, null, null, null], // 2ª propriedade ativa
    Battlepass: () => [2, 1, 1500, false], // [freeResgatado, premiumResgatado, pontos, temPremium]
    Ranking: (b) => {
      console.log("[mock] Ranking", b);
      return MOCK_RANKING;
    },
    Statistics: () => MOCK_STATISTICS,
    Daily: () => ["01-01-1991", 3], // pode resgatar dia 4
    Marketplace: () => MOCK_MARKETPLACE,
    MarketplaceInventory: () => MOCK_INVENTORY,
    // Ações
    Close: noop("Close"),
    Hud: noop("Hud"),
    Map: noop("Map"),
    Settings: noop("Settings"),
    Disconnect: noop("Disconnect"),
    Code: async (body) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const code = String(body.Code || "").trim();
      if (code.toUpperCase() === "ERRO") throw new Error("Falha de conexão simulada");
      const invalid = code.toUpperCase() === "INVALIDO" || !code;
      const used = code.toUpperCase() === "USADO";
      window.postMessage({ Action: "Notify", Payload: {
        Title: invalid || used ? "Aviso" : "Parabéns",
        Message: invalid ? "Código inválido." : used ? "Código já resgatado." : "Código resgatado com sucesso.",
        Type: invalid || used ? "amarelo" : "verde",
      } }, "*");
      return !invalid && !used;
    },
    StoreBuy: ok("StoreBuy"),
    PremiumBuy: (b) => {
      console.log("[mock] PremiumBuy", b);
      return 2592000;
    }, // 30d em segundos
    PropertyBuy: (b) => {
      console.log("[mock] PropertyBuy", b);
      return 2592000;
    },
    PropertyWaypoint: noop("PropertyWaypoint"),
    BattlepassBuy: ok("BattlepassBuy"),
    BattlepassRescue: ok("BattlepassRescue"),
    DailyRescue: ok("DailyRescue"),
    MarketplaceBuy: ok("MarketplaceBuy"),
    MarketplaceAnnounce: ok("MarketplaceAnnounce"),
    MarketplaceCancel: ok("MarketplaceCancel"),
    OpenBox: (b) => {
      console.log("[mock] OpenBox", b);
      return 2;
    }, // índice do item sorteado (1-based)
  };

  // ── 4) Patch window.fetch ──────────────────────────────────────────────────
  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(pause|vrp|mugshot|nui-fallback)\/(.+)$/.exec(
      url,
    );
    if (!match) return realFetch(input, init);

    const method = match[2];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* non-JSON */
    }

    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // ── 5) Favicon + fundo ────────────────────────────────────────────────────
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;
    Object.assign(document.body.style, {
      backgroundImage: `url("${BACKGROUND_URL}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    });
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // ── 6) window.nui helpers ─────────────────────────────────────────────────
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: () => send("Open"),
    close: () => send("Close"),
    notify: (type, t, msg) =>
      send("Notify", { Type: type, Title: t, Message: msg }),
    updateConfig: () => send("UpdateConfig"),
  };

  // ── 7) Seed ───────────────────────────────────────────────────────────────
  setTimeout(() => {
    send("Open");
    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                                            // abre a NUI",
        "  nui.close()                                           // fecha",
        "  nui.notify('verde',    'Título', 'Mensagem')          // toast verde",
        "  nui.notify('vermelho', 'Erro',   'Algo deu errado')   // toast vermelho",
        "  nui.notify('amarelo',  'Aviso',  'Atenção')           // toast amarelo",
        "  nui.updateConfig()                                     // recarrega Config",
        "  nui.send('MeuEvento', { chave: 'valor' })             // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
