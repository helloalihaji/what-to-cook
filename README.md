# چی بپزیم؟ — GitHub Pages

RTL lunch planning PWA for two people in Yerevan. Includes all 21 approved recipes, the original generated food photographs, editable quantities, calendar, inventory and shopping lists. The public client does not depend on a ChatGPT session.

## انتشار

۱. مخزن خصوصی `what-to-cook` را ایجاد کنید. در تنظیمات مخزن، در بخش Pages گزینه GitHub Actions را به‌عنوان منبع انتشار انتخاب کنید. انتشار از مخزن خصوصی حساب شخصی به GitHub Pro نیاز دارد. صفحات منتشرشده ممکن است عمومی باشند. فایل پشتیبان را هرگز در مخزن قرار ندهید.

۲. با ارسال کد به شاخه main، گردش کار Pages اجرا می‌شود. لینک نهایی در خروجی اجرای موفق گردش کار نمایش داده می‌شود. برای اجرای دوباره از Actions و سپس Run workflow استفاده کنید.

۳. بدون تنظیمات Supabase، اطلاعات فقط در مرورگر همان دستگاه ذخیره می‌شود. در این حالت برنامه را فقط روی دستگاه شخصی استفاده کنید. برای استفاده مشترک تنظیمات زیر لازم است.

## Shared household

- Use a dedicated Supabase project. Disable public signup in Authentication, create two confirmed email/password accounts in the dashboard, and run supabase/migrations/0001_households.sql once as the project database owner. The migration uses auth.uid(), a private RLS-enabled table with no client grants, and a restricted RPC. Use a dedicated project so no other accounts can sign in.
- In GitHub Settings → Secrets and variables → Actions → Variables set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (sb_publishable_ prefix). Never use the service-role or secret key. These two build variables are public. Rerun the Pages workflow after changing them. All sites under the same GitHub Pages origin share browser storage, so only host trusted code there. Prefer a dedicated domain for stronger isolation.
- Both users sign in separately. The owner creates a one-day code in تنظیمات → اعضای خانه → ساخت کد دعوت. The second user pastes it and taps پیوستن به خانه همسر. The guest sees the shared plan instead of the personal one. To disconnect, revoke access from the owner account. While online, open tabs check for updates every 4.5 seconds.
- To transfer from the previous app or device-only mode, export via تنظیمات → دریافت نسخه پشتیبان **before** switching. In the new app, sign in as owner, open تنظیمات → بازیابی نسخه پشتیبان and choose lunch.json. This replaces the current plan and stock, without changing access. Keep backup files private.
- On iPhone, open the deployed page in Safari, then Share → Add to Home Screen. After a repeat visit visited pages may be read from cache offline. Clear site data before handing a device to others.

## Development

Use Node.js 24. Run `npm ci`, `npm test`, `npm run dev`. Vite serves the /what-to-cook/ project path. Use `npm run test:ui` with local Chromium (CHROME_BIN or /usr/bin/chromium) and no Supabase variables for isolated browser tests. The database tests run the migration inside PGlite using simulated auth users. `npm run build` emits dist/ for Pages. Only publish dist/. The migration and workflow stay in the source repository.

The app uses React, TypeScript and Vite. src/data.ts contains two-person ingredient quantities and nutrition estimates. The estimates cover lunch only and do not recalculate for edited ingredients. src/planner.ts handles scheduling. src/model.ts aggregates canonical IDs and compatible units. src/backend.tsx selects Supabase or device-only storage. The generated food imagery and locally served Vazirmatn font are included with the font license.
