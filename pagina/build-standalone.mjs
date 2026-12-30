import { readFile, writeFile } from "node:fs/promises";

const root = new URL("./", import.meta.url);
const read = (name) => readFile(new URL("docs/" + name, root), "utf8");
const [html, css, app, base] = await Promise.all([
  read("index.html"), read("styles.css"), read("app.js"), read("context.json")
]);
const embedded = JSON.stringify(JSON.parse(base)).replace(/</g, "\\u003c");
const result = html
  .replace('<link rel="stylesheet" href="styles.css">', () => "<style>\n" + css + "\n</style>")
  .replace('<script src="app.js" defer></script>', "")
  .replace("</body>", () => "<script>window.ConalepEmbeddedContext=" + embedded +
    ";</script>\n<script>\n" + app.replace(/<\/script/gi, "<\\/script") + "\n</script>\n</body>");
await writeFile(new URL("conalep-262-demo.html", root), result, "utf8");
console.log("Archivo HTML de demostración generado.");
