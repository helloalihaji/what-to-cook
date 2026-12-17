const list = document.querySelector("#meals");
const footer = document.querySelector("footer");
const dialog = document.querySelector("dialog");
const output = document.querySelector("#groceries");
const pantryToggle = document.querySelector("#pantry-toggle");
const pantryPanel = document.querySelector("#pantry-panel");
const chipsRoot = document.querySelector("#chips");
const haveCount = document.querySelector("#have-count");
const clearHave = document.querySelector("#clear-have");
const filterBar = document.querySelector("#filter-bar");
const filterSummary = document.querySelector("#filter-summary");
const readyOnlyBtn = document.querySelector("#ready-only");
const clearBar = document.querySelector("#clear-bar");
const emptyMsg = document.querySelector("#empty");

const selected = new Set();
const have = new Set();
let readyOnly = false;

const storageKey = "lunch.simple.v1";
const haveKey = "lunch.have.v1";
const fa = (n) => n.toLocaleString("fa-IR");

try {
  for (const index of JSON.parse(localStorage.getItem(storageKey) || "[]")) {
    if (Number.isInteger(index) && meals[index]) selected.add(index);
  }
  for (const id of JSON.parse(localStorage.getItem(haveKey) || "[]")) {
    if (typeof id === "string" && mainIngredientIds.has(id)) have.add(id);
  }
} catch {} // Private browsing and standalone files can restrict storage.

function saveSelected() {
  footer.hidden = selected.size === 0;
  document.querySelector("#count").textContent = fa(selected.size) + " غذا";
  try {
    localStorage.setItem(storageKey, JSON.stringify([...selected]));
  } catch {}
}

function saveHave() {
  try {
    localStorage.setItem(haveKey, JSON.stringify([...have]));
  } catch {}
}

const mealRows = meals.map(([name], index) => {
  const row = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = selected.has(index);
  box.addEventListener("change", () => {
    if (box.checked) selected.add(index);
    else selected.delete(index);
    saveSelected();
  });
  const body = document.createElement("span");
  body.className = "meal-body";
  const top = document.createElement("span");
  top.className = "meal-top";
  const title = document.createElement("span");
  title.textContent = name;
  const badge = document.createElement("span");
  badge.className = "meal-badge";
  badge.textContent = "آماده پخت";
  badge.hidden = true;
  top.append(title, badge);
  const missing = document.createElement("span");
  missing.className = "meal-missing";
  missing.hidden = true;
  body.append(top, missing);
  row.append(box, body);
  list.append(row);
  return { row, badge, missing };
});

const chipButtons = new Map();
for (const [groupTitle, ids] of mainIngredientGroups) {
  const group = document.createElement("div");
  group.className = "chip-group";
  const heading = document.createElement("div");
  heading.className = "chip-group-title";
  heading.textContent = groupTitle;
  const wrap = document.createElement("div");
  wrap.className = "chip-list";
  for (const id of ids) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = ingredients[id][0];
    btn.setAttribute("aria-pressed", String(have.has(id)));
    btn.addEventListener("click", () => {
      if (have.has(id)) have.delete(id);
      else have.add(id);
      btn.setAttribute("aria-pressed", String(have.has(id)));
      if (have.size === 0) readyOnly = false;
      saveHave();
      renderMeals();
    });
    chipButtons.set(id, btn);
    wrap.append(btn);
  }
  group.append(heading, wrap);
  chipsRoot.append(group);
}

function resetFilter() {
  have.clear();
  readyOnly = false;
  for (const btn of chipButtons.values()) btn.setAttribute("aria-pressed", "false");
  saveHave();
  renderMeals();
}

function renderMeals() {
  const active = have.size > 0;
  haveCount.hidden = !active;
  haveCount.textContent = fa(have.size) + " ماده";
  clearHave.hidden = !active;
  filterBar.hidden = !active;
  readyOnlyBtn.setAttribute("aria-pressed", String(readyOnly));

  if (!active) {
    emptyMsg.hidden = true;
    for (let i = 0; i < mealRows.length; i++) {
      const { row, badge, missing } = mealRows[i];
      row.hidden = false;
      badge.hidden = true;
      missing.hidden = true;
      missing.textContent = "";
      list.append(row);
    }
    return;
  }

  const allMatches = filterMeals(have, false);
  const readyCount = allMatches.filter((r) => r.ready).length;
  const partialCount = allMatches.length - readyCount;
  const visible = readyOnly ? allMatches.filter((r) => r.ready) : allMatches;
  const visibleSet = new Set(visible.map((r) => r.index));

  if (readyCount > 0 && partialCount > 0) {
    filterSummary.textContent =
      fa(readyCount) + " آماده پخت • " + fa(partialCount) + " نزدیک";
  } else if (readyCount > 0) {
    filterSummary.textContent = fa(readyCount) + " غذای آماده پخت";
  } else if (partialCount > 0) {
    filterSummary.textContent = fa(partialCount) + " غذای نزدیک";
  } else {
    filterSummary.textContent = "غذایی پیدا نشد";
  }
  readyOnlyBtn.hidden = partialCount === 0 && !readyOnly;

  for (const item of visible) {
    const { row, badge, missing } = mealRows[item.index];
    row.hidden = false;
    badge.hidden = !item.ready;
    if (item.ready) {
      missing.hidden = true;
      missing.textContent = "";
    } else {
      missing.hidden = false;
      missing.textContent =
        "کمبود: " + item.missing.map((id) => ingredients[id][0]).join("، ");
    }
    list.append(row);
  }
  for (let i = 0; i < mealRows.length; i++) {
    if (!visibleSet.has(i)) {
      const { row, badge, missing } = mealRows[i];
      row.hidden = true;
      badge.hidden = true;
      missing.hidden = true;
      list.append(row);
    }
  }
  emptyMsg.hidden = visible.length > 0;
}

pantryToggle.addEventListener("click", () => {
  const open = pantryToggle.getAttribute("aria-expanded") === "true";
  pantryToggle.setAttribute("aria-expanded", String(!open));
  pantryPanel.hidden = open;
});
clearHave.addEventListener("click", resetFilter);
clearBar.addEventListener("click", resetFilter);
readyOnlyBtn.addEventListener("click", () => {
  readyOnly = !readyOnly;
  renderMeals();
});

saveSelected();
renderMeals();

document.querySelector("#show").onclick = () => {
  output.replaceChildren(
    ...groceries(selected).map((item) => {
      const row = document.createElement("li");
      const nameWrap = document.createElement("span");
      nameWrap.className = "item-name";
      nameWrap.append(item.name);
      if (have.has(item.id)) {
        const tag = document.createElement("span");
        tag.className = "in-home";
        tag.textContent = "دارید";
        nameWrap.append(tag);
      }
      const value = document.createElement("span");
      value.textContent = amount(item);
      row.append(nameWrap, value);
      return row;
    }),
  );
  dialog.showModal();
  dialog.scrollTop = 0;
};
document.querySelector("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
