export const groups = [
  "گوشت، مرغ و ماهی",
  "میوه و سبزیجات",
  "لبنیات",
  "برنج، غلات و ماکارونی",
  "حبوبات",
  "ادویه و چاشنی",
  "روغن و سس",
  "محصولات منجمد",
  "سایر موارد",
];
export const units = [
  "گرم",
  "کیلوگرم",
  "میلی‌لیتر",
  "لیتر",
  "عدد",
  "حبه",
  "قاشق غذاخوری",
  "قاشق چای‌خوری",
  "بسته",
  "دسته",
  "پیمانه",
];
export type Item = {
  id: string;
  name: string;
  g: number;
  q: number;
  u: number;
  opt?: boolean;
  cooked?: boolean;
  pack?: number;
};
export const catalog: Record<string, Item> = {};
[
  "beef:گوشت خورشتی|mince:گوشت چرخ‌کرده|leg:ران مرغ|breast:سینه مرغ|fish:فیله قزل‌آلا|shank:ماهیچه گوسفند|lamb:گوشت گوسفندی با استخوان",
  "onion:پیاز|potato:سیب‌زمینی|garlic:سیر:5|tomato:گوجه‌فرنگی|mush:قارچ|lemon:لیموترش:4|parsley:جعفری تازه|eggplant:بادمجان|zucchini:کدو سبز|pumpkin:کدو حلوایی|leek:تره‌فرنگی|carrot:هویج|pepper:فلفل دلمه‌ای|herbs:سبزی قورمه تازه|broccoli:کلم بروکلی",
  "milk:شیر:2|butter:کره|cream:خامه|yogurt:ماست چکیده|cheese:پنیر پارمزان",
  "rice:برنج|spag:ماکارونی رشته‌ای|penne:پاستا پنه|bread:نان سبوس‌دار|flour:آرد|oats:جو دوسر پرک",
  "lentil:عدس|split:لپه|kidney:لوبیا قرمز|chick:نخود|white:لوبیا سفید|pinto:لوبیا چیتی",
  "salt:نمک|black:فلفل سیاه|tur:زردچوبه|saff:زعفران|lime:لیمو عمانی:4|cin:دارچین|sugar:شکر|bar:زرشک|raisin:کشمش|oreg:آویشن|pap:پاپریکا",
  "oil:روغن:2|paste:رب گوجه‌فرنگی|pom:رب انار",
  "frozen:نخودفرنگی منجمد",
  "egg:تخم‌مرغ:4|walnut:مغز گردو|water:آب:2",
].forEach((row, g) =>
  row.split("|").forEach((s) => {
    let [id, name, u] = s.split(":");
    catalog[id] = { id, name, g, u: Number(u || 0), q: 1 };
  }),
);
export function parse(str: string): Item[] {
  return str
    .trim()
    .split(/ +/)
    .filter(Boolean)
    .map((t) => {
      const [, id, q, opt] = t.match(/^([a-z]+)([.\d]+)(\?)?$/)!;
      if (!catalog[id]) throw Error(id);
      return { ...catalog[id], q: +q, opt: !!opt };
    });
}
export type Variant = {
  name: string;
  photo: number;
  items: Item[];
  steps: string;
};
export type Recipe = {
  id: string;
  name: string;
  en: string;
  category: string;
  protein: string;
  carb: string;
  style: string;
  weight: number;
  prep: number;
  cook: number;
  servings: number;
  enabled: boolean;
  items: Item[];
  steps: string;
  tags: string[];
  kcal: number;
  grams: number;
  side: string;
  photo: number;
  variants: Variant[];
  variation: number;
};
const spice = " salt3 black0.6",
  base = " onion120 oil20 tur1" + spice,
  pilaf = " rice180",
  stew = " beef250 paste35" + base + pilaf;
function meal(
  photo: number,
  name: string,
  en: string,
  meta: string,
  amounts: string,
  side: string,
  steps: string,
  tags: string,
): Recipe {
  let [category, protein, carb, style, w, p, c, k, g] = meta.split(" ");
  return {
    id: String(photo),
    photo,
    name,
    en,
    category,
    protein,
    carb,
    style,
    weight: +w,
    prep: +p,
    cook: +c,
    kcal: +k,
    grams: +g,
    items: parse(amounts),
    side,
    steps,
    tags: tags.split(" "),
    servings: 2,
    enabled: true,
    variants: [],
    variation: 0,
  };
}
const rice =
  " برنج را بشویید، در آب جوش نیم‌پز و آبکش کنید و ۳۵ دقیقه دم بگذارید.";
export const seed = [
  meal(
    5,
    "عدسی",
    "Persian Lentil Stew",
    "خوراک حبوبات نان آب‌پز 1 10 45 480 23",
    "lentil160 potato120 bread100 water700? lemon1?" + base,
    "نان سبوس‌دار",
    "پیاز را با ادویه تفت دهید. عدس شسته و آب را اضافه کنید. بعد از ۲۰ دقیقه سیب‌زمینی نگینی را بریزید و تا لعاب‌دار شدن بپزید. با نان و لیمو سرو کنید.",
    "حبوبات فیبر آهن غلات‌کامل",
  ),
  meal(
    6,
    "عدس‌پلو",
    "Persian Lentil Rice",
    "پلو حبوبات برنج دمی 2 15 60 640 19",
    "lentil100 raisin40 cin1 saff0.1?" + base + pilaf,
    "کشمش",
    "عدس را جداگانه ۲۰ دقیقه بپزید. برنج را نیم‌پز و آبکش کنید و با عدس و دارچین لایه‌لایه دم کنید. پیاز و کشمش را با ادویه تفت دهید و روی پلو بریزید.",
    "حبوبات فیبر آهن",
  ),
  meal(
    7,
    "ماکارونی",
    "Persian-style Macaroni with Ground Meat",
    "ماکارونی قرمز پاستا دمی 3 15 45 740 36",
    "spag180 mince200 potato140 paste40 pepper70?" + base,
    "ته‌دیگ سیب‌زمینی",
    "پیاز، گوشت، ادویه و رب را تفت دهید و بگذارید گوشت کاملاً بپزد. رشته‌ها را نیم‌پز و آبکش کنید. کف قابلمه روغن و ورقه‌های سیب‌زمینی بچینید و ماکارونی و مایه را ۲۵ دقیقه دم کنید.",
    "آهن",
  ),
  meal(
    8,
    "پاستا",
    "Italian-style Pasta",
    "پاستا لبنیات پاستا تابه‌ای 2 10 20 600 22",
    "penne180 mush200 cream80 milk120 cheese35 garlic2 butter15 oreg1?" + spice,
    "پارمزان",
    "پنه را طبق زمان روی بسته بپزید. قارچ و سیر را با کره تفت دهید، شیر و خامه و ادویه را روی حرارت ملایم اضافه کنید. پنه و پنیر را با سس مخلوط کنید.",
    "کلسیم",
  ),
  meal(
    1,
    "زرشک‌پلو با مرغ",
    "Barberry Rice with Chicken",
    "پلو مرغ برنج دمی 2 20 60 720 39",
    "rice200 leg500 bar35 saff0.2 onion100 paste25 oil20 tur1 butter10 sugar10?" +
      spice,
    "زرشک زعفرانی",
    "مرغ را با پیاز و زردچوبه طلایی کنید. رب، ادویه و یک لیوان آب اضافه کنید و تا پخت کامل مرغ بپزید." +
      rice +
      " زرشک را کوتاه با کره و کمی شکر تفت دهید و با زعفران دم‌کرده روی پلو بریزید.",
    "آهن",
  ),
  meal(
    12,
    "زرشک‌پلو با ماهیچه",
    "Barberry Rice with Lamb Shank",
    "پلو قرمز برنج آرام‌پز 3 20 180 840 48",
    "shank700 bar35 saff0.2 garlic3 butter15 cin1?" + base + pilaf,
    "زرشک زعفرانی",
    "ماهیچه را با پیاز، سیر و ادویه سرخ کنید. با دو لیوان آب روی حرارت کم بپزید تا گوشت از استخوان جدا شود." +
      rice +
      " زرشک را با کره تفت دهید و همراه زعفران روی پلو بدهید.",
    "آهن",
  ),
  meal(
    4,
    "ماهی",
    "Fish",
    "دریایی ماهی سیب‌زمینی تابه‌ای 1 15 25 480 39",
    "fish360 lemon1 garlic2 potato320 parsley20 oil20 pap1" + spice,
    "سیب‌زمینی و جعفری",
    "سیب‌زمینی را خرد و آب‌پز کنید. فیله‌ها را با سیر، آب لیمو و ادویه مزه‌دار و در روغن از دو طرف بپزید تا مرکز ماهی مات و ورقه‌ورقه شود. کنار جعفری و سیب‌زمینی بگذارید.",
    "امگا۳",
  ),
  meal(
    3,
    "قورمه‌سبزی",
    "Persian Herb Stew",
    "خورشت قرمز برنج خورشت 3 30 150 740 39",
    "herbs400 beef250 kidney80 lime2" + base + pilaf,
    "برنج",
    "لوبیا را از شب قبل بخیسانید، آبش را عوض کنید و دست‌کم ۳۰ دقیقه بجوشانید. سبزی خردشده را سرخ کنید. پیاز و گوشت را با ادویه تفت دهید. لوبیا و سبزی را با سه لیوان آب اضافه کنید. در ساعت آخر لیموی سوراخ‌شده را بریزید و اجازه دهید جا بیفتد." +
      rice,
    "حبوبات سبزیجات آهن فیبر",
  ),
  meal(
    9,
    "قیمه",
    "Persian Split Pea Stew",
    "خورشت قرمز برنج خورشت 3 20 110 760 40",
    "split80 lime2 potato160 cin1?" + stew,
    "سیب‌زمینی سرخ‌شده و برنج",
    "پیاز و گوشت و ادویه را سرخ کنید. لپه شسته و رب را تفت دهید و با سه لیوان آب بپزید. در نیم ساعت آخر لیمو عمانی اضافه کنید. سیب‌زمینی خلالی را سرخ کنید." +
      rice,
    "حبوبات آهن فیبر",
  ),
  meal(
    10,
    "قیمه بادمجان",
    "Persian Eggplant and Split Pea Stew",
    "خورشت قرمز برنج خورشت 3 25 115 750 40",
    "split70 eggplant400 lime2 tomato150" + stew,
    "برنج",
    "پیاز، گوشت، ادویه، لپه خیسانده و رب را تفت دهید و با سه لیوان آب بپزید. بادمجان را ورقه و طلایی کنید. بیست دقیقه آخر با لیمو عمانی و گوجه به خورشت بیفزایید." +
      rice,
    "حبوبات سبزیجات فیبر آهن",
  ),
  meal(
    11,
    "خورشت کدو سبز",
    "Persian Zucchini Stew",
    "خورشت قرمز برنج خورشت 2 15 100 640 34",
    "zucchini400 tomato150 lemon1?" + stew,
    "برنج",
    "گوشت، پیاز، ادویه و رب را تفت دهید و با دو لیوان آب بپزید. کدوها را نصف و کمی سرخ کنید. با گوجه در ۲۰ دقیقه پایانی به خورشت اضافه کنید و با آب لیمو مزه بدهید." +
      rice,
    "سبزیجات آهن",
  ),
  meal(
    13,
    "فسنجان",
    "Persian Walnut and Pomegranate Stew",
    "خورشت مرغ برنج خورشت 3 20 150 910 45",
    "walnut140 pom75 leg400 sugar15?" + base + pilaf,
    "برنج",
    "گردوی آسیاب‌شده را کمی تفت دهید و با سه لیوان آب سرد آرام بجوشانید. مرغ را با پیاز و ادویه تفت دهید و همراه رب انار به گردو اضافه کنید. تا پخت کامل مرغ و غلیظ شدن سس مرتب هم بزنید." +
      rice,
    "امگا۳ فیبر",
  ),
  meal(
    2,
    "کتلت",
    "Persian Meat and Potato Patties",
    "سرخ‌کردنی قرمز سیب‌زمینی سرخ‌کرده 2 20 25 620 33",
    "mince250 potato300 onion100 egg1 oil40 tur1 tomato200 bread80?" + spice,
    "گوجه‌فرنگی",
    "پیاز و سیب‌زمینی خام را رنده و آبشان را بگیرید. با گوشت، تخم‌مرغ و ادویه ورز دهید. کتلت‌های نازک را در روغن از دو طرف کاملاً بپزید و با گوجه سرو کنید.",
    "آهن سبزیجات",
  ),
  meal(
    14,
    "ته‌چین مرغ",
    "Persian Saffron Chicken Rice Cake",
    "پلو مرغ برنج فر 3 25 90 710 46",
    "breast280 yogurt140 egg2 saff0.3 bar25?" + base + pilaf,
    "زرشک",
    "مرغ را با پیاز، ادویه و کمی آب بپزید و ریش‌ریش کنید. برنج را نیم‌پز و آبکش کنید. با ماست، تخم‌مرغ و زعفران دم‌کرده مخلوط کنید. مرغ را بین دو لایه برنج در ظرف چرب بگذارید و یک ساعت در فر ۱۸۰ درجه بپزید.",
    "کلسیم",
  ),
  meal(
    15,
    "آبگوشت",
    "Traditional Persian Lamb and Chickpea Stew",
    "سنتی قرمز نان آرام‌پز 3 15 180 800 43",
    "lamb400 chick60 white50 potato220 tomato180 lime1 paste20 onion140 tur2 bread150" +
      spice,
    "نان سبوس‌دار",
    "حبوبات را از شب قبل بخیسانید و آبشان را عوض کنید. با گوشت و پیاز و ادویه در یک لیتر آب بجوشانید و سپس آرام بپزید. در ساعت آخر گوجه، رب، لیمو و سیب‌زمینی را اضافه کنید. آب را جدا کنید و مواد را بکوبید.",
    "حبوبات فیبر آهن غلات‌کامل",
  ),
  meal(
    16,
    "کباب تابه‌ای",
    "Persian Pan Kebab",
    "کباب قرمز برنج تابه‌ای 2 15 30 700 38",
    "mince300 tomato250 onion120 oil10 tur1" + pilaf + spice,
    "برنج و گوجه",
    "پیاز رنده‌شده را آب بگیرید و با گوشت و ادویه ورز دهید. کف تابه چرب پهن کنید، برش دهید و دو طرف را با گوجه تا پخت کامل بپزید." +
      rice,
    "آهن سبزیجات",
  ),
  meal(
    17,
    "استانبولی‌پلو",
    "Persian Tomato and Potato Rice",
    "پلو گیاهی برنج دمی 2 15 45 510 10",
    "tomato400 potato200 paste20" + base + pilaf,
    "سیب‌زمینی نگینی",
    "پیاز و سیب‌زمینی نگینی را با ادویه و رب تفت دهید. گوجه رنده‌شده و برنج شسته را اضافه کنید. تا یک بند انگشت آب بریزید. پس از جذب آب ۳۰ دقیقه دم کنید.",
    "سبزیجات فیبر",
  ),
  meal(
    18,
    "خوراک مرغ",
    "Chicken with interchangeable side dishes",
    "خوراک مرغ متغیر گریل 1 15 35 490 43",
    "breast340 garlic2 lemon1 oil15 pap1" + spice,
    "دورچین انتخابی",
    "سینه مرغ را یکدست پهن کنید. با آب لیمو، سیر، روغن و ادویه مزه‌دار کنید. هر دو طرف را در تابه گریل کنید تا دمای مرکز به ۷۴ درجه برسد.",
    "پروتئین",
  ),
  meal(
    19,
    "سوپ کدو",
    "Pumpkin or Squash Soup",
    "سوپ لبنیات نان سوپ 1 15 35 390 11",
    "pumpkin500 carrot100 onion80 butter15 milk200 bread100 cream30?" + spice,
    "نان سبوس‌دار",
    "پیاز را با کره نرم کنید. کدو و هویج خردشده و ادویه را با دو لیوان آب بپزید. پوره کنید و شیر را کم‌کم اضافه کنید و گرم کنید.",
    "سبزیجات فیبر کلسیم غلات‌کامل",
  ),
  meal(
    20,
    "سوپ تره‌فرنگی",
    "Leek Soup",
    "سوپ لبنیات جو سوپ 1 15 35 340 12",
    "leek300 potato180 milk300 butter20 oats50 cream30?" + spice,
    "خامه دلخواه",
    "تره‌فرنگی را باز کنید، خوب بشویید و حلقه کنید. با کره نرم کنید، سیب‌زمینی و جو و ادویه را با دو لیوان آب اضافه کنید. بعد از پخت پوره کنید و شیر را بیفزایید.",
    "سبزیجات فیبر کلسیم غلات‌کامل",
  ),
  meal(
    21,
    "خوراک لوبیا چیتی",
    "Persian Pinto Bean Stew",
    "خوراک حبوبات نان آب‌پز 1 10 100 525 25",
    "pinto180 paste35 potato100 bread100 lemon1?" + base,
    "نان سبوس‌دار",
    "لوبیا را از شب قبل بخیسانید. آب را عوض کنید و لوبیا را ۳۰ دقیقه بجوشانید و سپس آرام بپزید. پیاز، ادویه و رب تفت‌داده و سیب‌زمینی را اضافه کنید. تا غلیظ شدن بپزید.",
    "حبوبات آهن فیبر غلات‌کامل",
  ),
];
seed[17].variants = [
  [
    "پوره سیب‌زمینی",
    "potato350 butter15 milk80",
    "سیب‌زمینی را آب‌پز کنید و با کره و شیر گرم بکوبید.",
  ],
  [
    "سس قارچ",
    "mush200 cream70 butter10",
    "قارچ را در کره تفت دهید و با خامه غلیظ کنید.",
  ],
  [
    "سیب‌زمینی سرخ‌شده",
    "potato350 oil40",
    "سیب‌زمینی خلال‌شده را خشک و در روغن سرخ کنید.",
  ],
  [
    "سبزیجات تنوری",
    "carrot150 broccoli180 zucchini150 oil10",
    "سبزیجات خردشده را با روغن ۲۵ دقیقه در فر ۲۰۰ درجه برشته کنید.",
  ],
].map(([name, s, steps], i) => ({
  name,
  items: parse(s),
  steps,
  photo: i ? 21 + i : 18,
}));
