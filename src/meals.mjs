// Raw quantities per meal for two adults. Chicken includes mashed potatoes.
const ingredients = {
  beef: ["گوشت خورشتی", "گرم"],
  mince: ["گوشت چرخ‌کرده", "گرم"],
  leg: ["ران مرغ", "گرم"],
  breast: ["سینه مرغ", "گرم"],
  fish: ["فیله قزل‌آلا", "گرم"],
  shank: ["ماهیچه گوسفند", "گرم"],
  lamb: ["گوشت گوسفندی با استخوان", "گرم"],
  onion: ["پیاز", "گرم"],
  potato: ["سیب‌زمینی", "گرم"],
  garlic: ["سیر", "حبه"],
  tomato: ["گوجه‌فرنگی", "گرم"],
  mush: ["قارچ", "گرم"],
  lemon: ["لیموترش", "عدد"],
  parsley: ["جعفری تازه", "گرم"],
  eggplant: ["بادمجان", "گرم"],
  zucchini: ["کدو سبز", "گرم"],
  pumpkin: ["کدو حلوایی", "گرم"],
  leek: ["تره‌فرنگی", "گرم"],
  carrot: ["هویج", "گرم"],
  herbs: ["سبزی قورمه تازه", "گرم"],
  milk: ["شیر", "میلی‌لیتر"],
  butter: ["کره", "گرم"],
  cream: ["خامه", "گرم"],
  yogurt: ["ماست چکیده", "گرم"],
  cheese: ["پنیر پارمزان", "گرم"],
  rice: ["برنج", "گرم"],
  spag: ["ماکارونی رشته‌ای", "گرم"],
  penne: ["پاستا پنه", "گرم"],
  bread: ["نان سبوس‌دار", "گرم"],
  oats: ["جو دوسر پرک", "گرم"],
  lentil: ["عدس", "گرم"],
  split: ["لپه", "گرم"],
  kidney: ["لوبیا قرمز", "گرم"],
  chick: ["نخود", "گرم"],
  white: ["لوبیا سفید", "گرم"],
  pinto: ["لوبیا چیتی", "گرم"],
  salt: ["نمک", "گرم"],
  black: ["فلفل سیاه", "گرم"],
  tur: ["زردچوبه", "گرم"],
  saff: ["زعفران", "گرم"],
  lime: ["لیمو عمانی", "عدد"],
  cin: ["دارچین", "گرم"],
  bar: ["زرشک", "گرم"],
  raisin: ["کشمش", "گرم"],
  pap: ["پاپریکا", "گرم"],
  oil: ["روغن", "میلی‌لیتر"],
  paste: ["رب گوجه‌فرنگی", "گرم"],
  pom: ["رب انار", "گرم"],
  egg: ["تخم‌مرغ", "عدد"],
  walnut: ["مغز گردو", "گرم"],
};
const meals = [
  [
    "عدسی",
    {
      lentil: 160,
      potato: 120,
      bread: 100,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "عدس‌پلو",
    {
      lentil: 100,
      raisin: 40,
      cin: 1,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "ماکارونی",
    {
      spag: 180,
      mince: 200,
      potato: 140,
      paste: 40,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "پاستا",
    {
      penne: 180,
      mush: 200,
      cream: 80,
      milk: 120,
      cheese: 35,
      garlic: 2,
      butter: 15,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "زرشک‌پلو با مرغ",
    {
      rice: 200,
      leg: 500,
      bar: 35,
      saff: 0.2,
      onion: 100,
      paste: 25,
      oil: 20,
      tur: 1,
      butter: 10,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "زرشک‌پلو با ماهیچه",
    {
      shank: 700,
      bar: 35,
      saff: 0.2,
      garlic: 3,
      butter: 15,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "ماهی",
    {
      fish: 360,
      lemon: 1,
      garlic: 2,
      potato: 320,
      parsley: 20,
      oil: 20,
      pap: 1,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "قورمه‌سبزی",
    {
      herbs: 400,
      beef: 250,
      kidney: 80,
      lime: 2,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "قیمه",
    {
      split: 80,
      lime: 2,
      potato: 160,
      beef: 250,
      paste: 35,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "قیمه بادمجان",
    {
      split: 70,
      eggplant: 400,
      lime: 2,
      tomato: 150,
      beef: 250,
      paste: 35,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "خورشت کدو سبز",
    {
      zucchini: 400,
      tomato: 150,
      beef: 250,
      paste: 35,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "فسنجان",
    {
      walnut: 140,
      pom: 75,
      leg: 400,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "کتلت",
    {
      mince: 250,
      potato: 300,
      onion: 100,
      egg: 1,
      oil: 40,
      tur: 1,
      tomato: 200,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "ته‌چین مرغ",
    {
      breast: 280,
      yogurt: 140,
      egg: 2,
      saff: 0.3,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "آبگوشت",
    {
      lamb: 400,
      chick: 60,
      white: 50,
      potato: 220,
      tomato: 180,
      lime: 1,
      paste: 20,
      onion: 140,
      tur: 2,
      bread: 150,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "کباب تابه‌ای",
    {
      mince: 300,
      tomato: 250,
      onion: 120,
      oil: 10,
      tur: 1,
      rice: 180,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "استانبولی‌پلو",
    {
      tomato: 400,
      potato: 200,
      paste: 20,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
      rice: 180,
    },
  ],
  [
    "خوراک مرغ",
    {
      breast: 340,
      garlic: 2,
      lemon: 1,
      oil: 15,
      pap: 1,
      salt: 3,
      black: 0.6,
      potato: 350,
      butter: 15,
      milk: 80,
    },
  ],
  [
    "سوپ کدو",
    {
      pumpkin: 500,
      carrot: 100,
      onion: 80,
      butter: 15,
      milk: 200,
      bread: 100,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "سوپ تره‌فرنگی",
    {
      leek: 300,
      potato: 180,
      milk: 300,
      butter: 20,
      oats: 50,
      salt: 3,
      black: 0.6,
    },
  ],
  [
    "خوراک لوبیا چیتی",
    {
      pinto: 180,
      paste: 35,
      potato: 100,
      bread: 100,
      onion: 120,
      oil: 20,
      tur: 1,
      salt: 3,
      black: 0.6,
    },
  ],
];

const mainIngredientGroups = [
  [
    "پروتئین",
    ["beef", "mince", "leg", "breast", "fish", "shank", "lamb", "egg"],
  ],
  [
    "حبوبات و غلات",
    [
      "rice",
      "lentil",
      "split",
      "kidney",
      "pinto",
      "chick",
      "white",
      "spag",
      "penne",
      "oats",
    ],
  ],
  [
    "سبزیجات",
    [
      "potato",
      "tomato",
      "herbs",
      "eggplant",
      "zucchini",
      "mush",
      "pumpkin",
      "leek",
      "carrot",
    ],
  ],
  [
    "لبنیات و بقیه",
    ["milk", "yogurt", "cream", "cheese", "walnut", "pom", "bar"],
  ],
];
const mainIngredientIds = new Set(
  mainIngredientGroups.flatMap(([, ids]) => ids),
);

function mealMainIds(index) {
  return Object.keys(meals[index][1]).filter((id) => mainIngredientIds.has(id));
}
function filterMeals(have, readyOnly = false) {
  const pantry = new Set(have);
  if (pantry.size === 0) {
    return meals.map((_, index) => ({
      index,
      matched: [],
      missing: [],
      ready: false,
    }));
  }
  const results = [];
  for (let index = 0; index < meals.length; index++) {
    const main = mealMainIds(index);
    const matched = main.filter((id) => pantry.has(id));
    if (matched.length === 0) continue;
    const missing = main.filter((id) => !pantry.has(id));
    const ready = missing.length === 0;
    if (readyOnly && !ready) continue;
    results.push({ index, matched, missing, ready });
  }
  results.sort(
    (a, b) =>
      Number(b.ready) - Number(a.ready) ||
      a.missing.length - b.missing.length ||
      b.matched.length - a.matched.length ||
      a.index - b.index,
  );
  return results;
}
function groceries(indices) {
  const totals = new Map();
  for (const index of new Set(indices)) {
    for (const [id, quantity] of Object.entries(meals[index][1])) {
      // Sum in milligrams or thousandths of the ingredient's base unit.
      totals.set(id, (totals.get(id) || 0) + Math.round(quantity * 1000));
    }
  }
  return Object.entries(ingredients)
    .filter(([id]) => totals.has(id))
    .map(([id, [name, unit]]) => ({
      id,
      name,
      quantity: totals.get(id) / 1000,
      unit,
    }));
}
function amount({ quantity, unit }) {
  if (quantity >= 1000 && ["گرم", "میلی‌لیتر"].includes(unit)) {
    quantity /= 1000;
    unit = unit === "گرم" ? "کیلوگرم" : "لیتر";
  }
  return (
    quantity.toLocaleString("fa-IR", { maximumFractionDigits: 4 }) + " " + unit
  );
}
export {
  ingredients,
  meals,
  mainIngredientGroups,
  mealMainIds,
  filterMeals,
  groceries,
  amount,
};
