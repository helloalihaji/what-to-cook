import test from "node:test";
import assert from "node:assert/strict";
import {
  ingredients,
  meals,
  mainIngredientGroups,
  mealMainIds,
  filterMeals,
  groceries,
  amount,
} from "../src/meals.mjs";
test("21 approved recipes and valid two-person amounts", () => {
  assert.equal(new Set(meals.map(([name]) => name)).size, 21);
  for (const [, items] of meals)
    for (const [id, q] of Object.entries(items)) {
      assert.ok(ingredients[id] && q > 0);
    }
});
test("no selection and no duplicate counting", () => {
  assert.deepEqual(groceries([]), []);
  assert.deepEqual(groceries([3, 3]), groceries([3]));
});
test("shared rice, onions and separate cuts", () => {
  const rows = groceries([7, 4, 12]);
  const totals = Object.fromEntries(rows.map((r) => [r.name, r.quantity]));
  assert.equal(rows.length, Object.keys(totals).length);
  assert.equal(totals["برنج"], 380);
  assert.equal(totals["پیاز"], 320);
  assert.equal(totals["گوشت خورشتی"], 250);
  assert.equal(totals["گوشت چرخ‌کرده"], 250);
  assert.equal(totals["ران مرغ"], 500);
});
test("deselecting, decimal spices and optional items", () => {
  const selection = new Set([0, 1, 4]);
  selection.delete(4);
  const rows = groceries(selection);
  assert.equal(rows.find((r) => r.name === "فلفل سیاه").quantity, 1.2);
  assert.ok(!rows.some((r) => ["ران مرغ", "آب", "زعفران"].includes(r.name)));
});
test("measurements, large shopping list and sides", () => {
  assert.equal(amount({ quantity: 1250, unit: "گرم" }), "۱٫۲۵ کیلوگرم");
  assert.equal(
    groceries([17]).find((r) => r.name === "سیب‌زمینی").quantity,
    350,
  );
  assert.equal(groceries(meals.keys()).length, Object.keys(ingredients).length);
});
test("main ingredients cover every meal and exist in ingredients", () => {
  const flat = mainIngredientGroups.flatMap(([, ids]) => ids);
  assert.equal(new Set(flat).size, flat.length);
  for (const id of flat) assert.ok(ingredients[id]);
  for (let i = 0; i < meals.length; i++) {
    assert.ok(mealMainIds(i).length >= 2);
  }
});
test("filterMeals ranks ready meals first, then fewest missing", () => {
  assert.equal(filterMeals([]).length, 21);
  const res = filterMeals(["lentil", "potato"]);
  assert.equal(meals[res[0].index][0], "عدسی");
  assert.equal(res[0].ready, true);
  assert.deepEqual(res[0].missing, []);
  const adasPolo = res.find((r) => meals[r.index][0] === "عدس‌پلو");
  assert.equal(adasPolo.ready, false);
  assert.deepEqual(adasPolo.missing, ["rice"]);
  const readyOnly = filterMeals(["lentil", "potato"], true);
  assert.deepEqual(
    readyOnly.map((r) => meals[r.index][0]),
    ["عدسی"],
  );
});
