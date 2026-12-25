import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { pages } from "./src/pages.js";
import { objects } from "./src/data.js";
const formats = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  webp: "image/webp",
  woff2: "font/woff2",
};
const server = createServer((req, res) => {
  const file =
    new URL(req.url, "http://localhost").pathname.replace(
      /^\/cleaning-site\//,
      "",
    ) || "index.html";
  if (
    !/^[\w.\/-]+$/.test(file) ||
    file.includes("..") ||
    file.startsWith("/") ||
    !existsSync("dist/" + file)
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("content-type", formats[file.split(".").pop()] || "text/plain");
  res.end(readFileSync("dist/" + file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port + "/cleaning-site/";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
mkdirSync("output", { recursive: true });
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("requestfailed", (r) => {
    if (r.failure().errorText !== "net::ERR_ABORTED") errors.push(r.url());
  });
  const sizes = [
    [1440, 900],
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [375, 812],
    [320, 740],
  ];
  for (const f of Object.keys(pages)) {
    await page.goto(base + f);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("h1").count(), 1);
    for (const url of await page
      .locator("a")
      .evaluateAll((as) => as.map((a) => a.href))) {
      if (!url.startsWith(base)) continue;
      const target = new URL(url);
      const dest = target.pathname.split("/").pop();
      assert.ok(pages[dest], url);
      if (target.hash)
        assert.ok(
          readFileSync("dist/" + dest, "utf8").includes(
            'id="' + target.hash.slice(1) + '"',
          ),
          url,
        );
    }
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const violations = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    );
    if (violations.length) errors.push([f, violations]);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (extra > 0) errors.push([f, width, extra]);
      if ([1440, 390].includes(width) || f === "index.html")
        await page.screenshot({
          path: "output/" + f + "-" + width + ".jpg",
          fullPage: [1440, 390].includes(width),
          quality: 83,
        });
    }
    console.log(f, JSON.stringify(violations));
  }
  await page.goto(base);
  await page.click(".menu");
  await page.click('nav a[href="calculator.html"]');
  await page.waitForURL("**/calculator.html");
  await page.click("#calc button");
  assert.equal(await page.locator("input:invalid").count(), 1);
  await page.fill("[name=area]", "10");
  for (const s of objects) {
    await page.selectOption("[name=object]", s.slug);
    for (const [i, [low, high]] of s.rates.entries()) {
      await page.selectOption("[name=kind]", String(i));
      assert.equal(
        (await page.textContent("output")).replace(/\s/g, ""),
        low * 10 + "–" + high * 10 + "₽",
      );
    }
  }
  await page.click("#calc button");
  await page.waitForURL("**/contacts.html?*");
  assert.equal(await page.inputValue("[name=object]"), "warehouse");
  assert.equal(await page.inputValue("[name=kind]"), "3");
  await page.fill("[name=details]", "По пятницам");
  await page.click("#copy");
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Склады, 10 м²\nПосле ремонта\nПо пятницам/,
  );
  await page.goBack();
  await page.goForward();
  await page.goto(base);
  assert.equal(await page.locator("canvas").count(), 0);
  await page.locator("input[type=range]").press("ArrowRight");
  assert.equal(await page.inputValue("input[type=range]"), "47");
  await page.click("summary");
  assert.equal(await page.locator("details[open]").count(), 1);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForSelector("canvas", { timeout: 30000 });
  await page.waitForTimeout(1200);
  await page.mouse.move(1100, 370);
  await page.screenshot({ path: "output/live.jpg" });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(240);
    await page.screenshot({ path: "output/live-" + width + ".jpg" });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      0,
    );
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.click(".next");
  assert.equal(await page.textContent(".controls span"), "02");
  await page.click(".prev");
  await page.click(".pause");
  assert.equal(await page.getAttribute(".pause", "aria-pressed"), "true");
  for (const y of [500, 1250, 3200, 700, 0]) {
    await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(220);
    await page.screenshot({ path: "output/motion-" + y + ".jpg" });
  }
  await page.click(".copy a");
  await page.waitForURL("**/calculator.html");
  await page.waitForTimeout(150);
  await page.screenshot({ path: "output/transition.jpg" });
  await page.evaluate(() => document.activeViewTransition?.finished);
  await page.goBack();
  await page.waitForSelector(".copy");
  assert.deepEqual(errors, []);
  console.log(
    "Passed routes, links, layouts, axe, prices, form, comparison, WebGL, scrolling and history",
  );
} finally {
  await browser.close();
  server.close();
}
