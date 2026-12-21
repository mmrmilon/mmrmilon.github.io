import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
// public/ is generated on every build. Never publish the repository root.
rmSync("public", { recursive: true, force: true });
mkdirSync("public/courses/fde-masterclass", { recursive: true });
for (const file of [
  "index.html",
  "css",
  "fonts",
  "images",
  "js",
  "techdiary",
]) {
  cpSync("../" + file, "public/" + file, { recursive: true });
}
cpSync("course/style.css", "public/courses/fde-masterclass/style.css");
const catalog = readFileSync("../courses/index.html", "utf8");
if (!catalog.includes('href="fde-masterclass/"'))
  throw Error("Update academy catalog link");
writeFileSync(
  "public/courses/index.html",
  catalog.replace('href="fde-masterclass/"', 'href="/academy"'),
);
cpSync("legacy.html", "public/courses/fde-masterclass/index.html");
cpSync("academy-mark.png","public/academy-mark.png");
