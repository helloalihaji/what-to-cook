<p align="center"><img src="assets/pot.svg" width="72" alt=""></p>

# What to Cook? (چی بپزیم؟)

A single-file, offline Persian meal picker: tick the dishes you want to cook and get a combined grocery list for two people, or tell it what you already have at home and see which meals are ready to cook.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform: Web](https://img.shields.io/badge/platform-web%20(offline)-lightgrey.svg)
![Language: JavaScript](https://img.shields.io/badge/language-JavaScript-f7df1e.svg)

## خلاصه (فارسی)

غذاها را تیک بزنید و «لیست خرید» را بزنید. مقدار مواد لازم برای دو نفر جمع می‌شود. خوراک مرغ با پورهٔ سیب‌زمینی حساب شده و مواد اختیاری حذف شده‌اند. با دکمهٔ «با مواد توی خونه چی بپزم؟» مواد اصلی موجود را انتخاب کنید تا غذاهای آماده پخت و غذاهایی که فقط یکی دو ماده کم دارند نشان داده شوند.

فایل `index.html` را دانلود کنید و در مرورگر باز کنید. نیازی به اینترنت یا حساب کاربری نیست. اگر مرورگر اجازه دهد، انتخاب‌ها فقط روی همان دستگاه ذخیره می‌شوند.

## Overview

What to Cook? is a small household tool written in Persian (right-to-left UI). It contains 21 everyday Iranian dishes with raw ingredient quantities for **two adults**. You pick the meals for the coming days and it adds up everything you need to buy, merging shared ingredients such as rice and onions into one line.

The whole app, including its font and icon, is built into one self-contained `index.html`. Download it, open it in any modern browser, and it works with no internet connection, no server and no account.

## Features

- **Combined grocery list**: select any number of meals and press «لیست خرید» (Shopping list). Quantities are summed across meals, shown in Persian digits, and converted to kilograms or litres above 1000 g / 1000 ml.
- **Two-person portions**: every recipe is measured for two adults. Optional ingredients are left out, and the chicken dish (خوراک مرغ) includes mashed potatoes as a side.
- **"What can I cook with what I have?"**: open the pantry sheet and tap the main ingredients you have, grouped as protein, legumes and grains, vegetables, and dairy and other. Salt, spices, oil and onion are assumed to be in the kitchen.
  - Meals you can cook right away get a «آماده پخت» (ready to cook) badge and are listed first.
  - Other meals are sorted by how few ingredients they are missing, and each shows what is missing.
  - The sheet gives live feedback, including meals that are one ingredient away.
  - «فقط آماده‌ها» (ready only) hides meals that are missing something.
  - Ingredients you already have are marked «دارید» (you have it) in the grocery list.
- **Remembers your choices**: selected meals and pantry items are saved in the browser's `localStorage` when the browser allows it.
- **Works offline**: one HTML file with the font embedded, no external requests.
- **Mobile-friendly**: designed for phones (bottom-sheet dialogs, safe-area insets) and checked at 320 px, 390 px and 1280 px wide. Respects `prefers-reduced-motion`.

### Included meals

عدسی، عدس‌پلو، ماکارونی، پاستا، زرشک‌پلو با مرغ، زرشک‌پلو با ماهیچه، ماهی، قورمه‌سبزی، قیمه، قیمه بادمجان، خورشت کدو سبز، فسنجان، کتلت، ته‌چین مرغ، آبگوشت، کباب تابه‌ای، استانبولی‌پلو، خوراک مرغ، سوپ کدو، سوپ تره‌فرنگی، خوراک لوبیا چیتی

## How it works

```
src/template.html ─┐
src/style.css ─────┤  (+ assets/vazirmatn.woff2 inlined as base64)
assets/pot.svg ────┼──►  node build.mjs  ──►  index.html
src/meals.mjs ─────┤                          dist/simple/index.html
src/main.js ───────┤
FONT-LICENSE ──────┘  (appended as an HTML comment)
```

- `src/meals.mjs` holds all data and logic: the ingredient list (name and unit), the 21 meals with quantities, the main-ingredient groups, and the pure functions `groceries()`, `amount()`, `filterMeals()` and `mealMainIds()`. It is an ES module so the tests can import it.
- `src/main.js` is the UI: it renders the meal checklist, pantry chips, dialogs and grocery list, and saves state to `localStorage`.
- `build.mjs` inlines the CSS, the base64 font, the SVG icon and the scripts into `src/template.html`, and writes the result to both `index.html` (committed to the repo) and `dist/simple/index.html` (used for deployment).
- **Matching logic**: a meal's "main" ingredients are the ones that appear in the pantry groups. A meal is *ready* when you have all of them. Results are ranked by ready first, then fewest missing, then most matched.

## Tech stack

- Plain HTML, CSS and JavaScript (no framework, no runtime dependencies)
- Node.js scripts for the build and unit tests (`node:test`)
- [Playwright](https://playwright.dev/) (`playwright-core`) with Chromium for the browser test
- Vazirmatn font, embedded
- GitHub Actions for testing and GitHub Pages deployment

## Getting started

### Just use it

Download `index.html` from this repository and open it in a browser. That is all.

### Build from source

Requirements: **Node.js 24** (the version used in CI). No packages are needed for the build or the unit tests.

```bash
git clone https://github.com/helloalihaji/what-to-cook.git
cd what-to-cook
npm test          # unit tests for the grocery and filter logic
npm run build     # writes index.html and dist/simple/index.html
```

## Development

| Command | What it does |
| --- | --- |
| `npm test` | Runs `test/groceries.mjs` with `node --test` |
| `npm run build` | Runs `build.mjs` to produce `index.html` and `dist/simple/index.html` |
| `npm run test:ui` | Builds, then runs the Playwright browser test in `test/mobile.mjs` |

### Changing meals or quantities

Edit `src/meals.mjs`. Each meal is `[name, { ingredientId: quantity, ... }]`, and every ingredient ID must exist in the `ingredients` table. Then run `npm test` and `npm run build`, and commit the regenerated `index.html`.

The unit tests check, among other things, that there are exactly 21 unique meals, that every quantity is positive, that shared ingredients are summed correctly, and that every meal has at least two main ingredients. Update the tests if you add or remove meals.

### Browser test

```bash
npm ci
npm run test:ui
```

`test/mobile.mjs` opens the built `index.html` offline in Chromium at three widths, selects meals, reloads to check persistence, verifies grocery totals and checks that the page makes no network requests and has no horizontal overflow. It saves screenshots to `artifacts/` (git-ignored).

The test uses `CHROME_BIN` if it is set; otherwise it tries `/usr/bin/chromium`, then Google Chrome and Chromium in `/Applications` on macOS. To point it at another browser:

```bash
CHROME_BIN="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:ui
```

## Deployment

`.github/workflows/pages.yml` runs on every push to `main` and on manual dispatch. It:

1. runs `npm test` and `npm run build` on Node.js 24,
2. fails if the committed `index.html` differs from the fresh build (so always commit the rebuilt file),
3. if GitHub Pages is enabled for the repository with **GitHub Actions** as the source, uploads `dist/simple` and deploys it.

## Project structure

```
what-to-cook/
├── index.html              # built, self-contained app (committed)
├── build.mjs               # build script
├── src/
│   ├── template.html       # HTML skeleton with placeholders
│   ├── style.css
│   ├── meals.mjs           # ingredients, meals and logic
│   └── main.js             # UI
├── assets/
│   ├── pot.svg             # logo
│   └── vazirmatn.woff2     # embedded font
├── test/
│   ├── groceries.mjs       # unit tests
│   └── mobile.mjs          # Playwright browser test
├── FONT-LICENSE
└── .github/workflows/pages.yml
```

## Privacy

The app makes no network requests. Your selections are stored only in your own browser's `localStorage`, and only if the browser allows storage for the page (some browsers restrict it for files opened from disk or in private mode, in which case nothing is saved).

## License

MIT — see [LICENSE](LICENSE).

The bundled **Vazirmatn** font (© The Vazirmatn Project Authors) is licensed under the SIL Open Font License, Version 1.1 — see [FONT-LICENSE](FONT-LICENSE).
