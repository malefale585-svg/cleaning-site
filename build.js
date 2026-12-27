import { createHash } from "node:crypto";
import { build } from "esbuild";
import {
  cpSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
} from "node:fs";
import { pages, layout } from "./src/pages.js";
const base = new URL(
  process.env.SITE_URL || "https://malefale585-svg.github.io/cleaning-site/",
);
const out = process.argv.includes("--pages") ? "./" : "dist/";
mkdirSync(out, { recursive: true });
for (const file of readdirSync(out))
  if (/^(motion|glass|chunk|model)-[A-Z0-9]{8}\.js$/.test(file))
    unlinkSync(out + file);
if (out !== "./")
  for (const f of ["assets", "favicon.svg"])
    cpSync(f, out + f, { recursive: true });
const font = "node_modules/@fontsource-variable/manrope/";
for (const lang of ["latin", "cyrillic"])
  cpSync(
    font + "files/manrope-" + lang + "-wght-normal.woff2",
    out + lang + ".woff2",
  );
cpSync(font + "LICENSE", out + "OFL.txt");
cpSync("node_modules/three/LICENSE", out + "three-license.txt");
await build({
  entryPoints: ["src/main.js", "src/styles.css"],
  external: ["*.woff2", "*.webp"],
  bundle: true,
  format: "esm",
  splitting: true,
  minify: true,
  outdir: out,
});
const url = (file) => new URL(file, base).href;
const entry = (file) => {
  const hash = createHash("sha256")
    .update(readFileSync(out + file))
    .digest("hex")
    .slice(0, 12);
  return file + "?v=" + hash;
};
const files = {
  style: entry("styles.css"),
  script: entry("main.js"),
  icon: entry("favicon.svg"),
};
for (const [file, page] of Object.entries(pages))
  writeFileSync(out + file, layout(file, page, url, files));
writeFileSync(
  out + "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    Object.keys(pages)
      .map((f) => "<url><loc>" + url(f) + "</loc></url>")
      .join("") +
    "</urlset>",
);
writeFileSync(
  out + "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + url("sitemap.xml") + "\n",
);
