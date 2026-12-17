const list = document.querySelector("#meals");
const footer = document.querySelector("footer");
const dialog = document.querySelector("dialog");
const output = document.querySelector("#groceries");
const selected = new Set();
const storageKey = "lunch.simple.v1";
try {
  for (const index of JSON.parse(localStorage.getItem(storageKey) || "[]")) {
    if (Number.isInteger(index) && meals[index]) selected.add(index);
  }
} catch {} // Private browsing and standalone files can restrict storage.
function update() {
  footer.hidden = selected.size === 0;
  document.querySelector("#count").textContent =
    selected.size.toLocaleString("fa-IR") + " غذا";
  try {
    localStorage.setItem(storageKey, JSON.stringify([...selected]));
  } catch {}
}
meals.forEach(([name], index) => {
  const row = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = selected.has(index);
  box.addEventListener("change", () => {
    if (box.checked) selected.add(index);
    else selected.delete(index);
    update();
  });
  row.append(box, name);
  list.append(row);
});
update();
document.querySelector("#show").onclick = () => {
  output.replaceChildren(
    ...groceries(selected).map((item) => {
      const row = document.createElement("li");
      const value = document.createElement("span");
      value.textContent = amount(item);
      row.append(item.name, value);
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
