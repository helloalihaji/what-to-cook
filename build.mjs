import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (f) => readFileSync(f, "utf8");
const html = read("src/template.html")
  .replace("<!--POT-->", () => read("assets/pot.svg").trim())
  .replace("/*STYLES*/", () =>
    read("src/style.css").replace(
      "FONTDATA",
      readFileSync("assets/vazirmatn.woff2").toString("base64"),
    ),
  )
  .replace(
    "/*APP*/",
    () => read("src/meals.mjs").split("export {")[0] + read("src/main.js"),
  )
  .replace(
    "</html>",
    () =>
      "<!--" + read("FONT-LICENSE").replaceAll("--", "- -") + "-->\n</html>",
  );
mkdirSync("dist/simple", { recursive: true });
writeFileSync("index.html", html);
writeFileSync("dist/simple/index.html", html);
