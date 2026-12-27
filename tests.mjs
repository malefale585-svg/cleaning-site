import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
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
    if (m.type() === "error" || /GL_INVALID|WebGL: INVALID/.test(m.text()))
      errors.push(m.text());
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
    await page.evaluate(async () =>
      Promise.all(
        Array.from(document.images, (img) => {
          img.loading = "eager";
          return img.decode();
        }),
      ),
    );
    assert.equal(await page.locator("h1").count(), 1);
    const email = "chistocleaningsupport@gmail.com";
    assert.equal(await page.textContent("footer .links a:first-child"), email);
    assert.equal(
      JSON.parse(await page.textContent('script[type="application/ld+json"]'))
        .email,
      email,
    );
    const contacts = await page
      .locator('a[href^="https:"],a[href^="mailto:"]')
      .evaluateAll((as) => as.map((a) => a.href));
    for (const href of contacts) {
      const link = new URL(href);
      if (link.hostname === "t.me")
        assert.equal(href, "https://t.me/+I_jhlzkfji1iYWJi");
      else {
        assert.equal(
          link.origin + link.pathname,
          "https://mail.google.com/mail/",
        );
        assert.equal(link.searchParams.get("to"), email);
        assert.equal(link.searchParams.get("view"), "cm");
      }
    }
    assert.ok(contacts.includes("https://t.me/+I_jhlzkfji1iYWJi"));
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
  await page.click('button[form="calc"]');
  assert.equal(await page.locator("input:invalid").count(), 1);
  await page.locator(".ruler input").press("ArrowRight");
  assert.equal(await page.inputValue("[name=area]"), "5");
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
  await page.click('button[form="calc"]');
  await page.waitForURL("**/contacts.html?*");
  assert.equal(await page.inputValue("[name=object]"), "warehouse");
  assert.equal(await page.inputValue("[name=kind]"), "3");
  assert.match(await page.textContent("#summary"), /750 – 950 ₽/);
  await page.fill("[name=details]", "По пятницам");
  await page.click("#copy");
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Склады, 10 м²\nПосле ремонта\nПо пятницам\nПредварительный расчёт за выезд — 750 – 950 ₽/,
  );
  // Intercept the outgoing navigation before it can reach a real mailbox.
  await page
    .context()
    .route("https://mail.google.com/**", (route) =>
      route.fulfill({ body: "Draft" }),
    );
  const draft = page
    .context()
    .waitForEvent("request", (r) =>
      r.url().startsWith("https://mail.google.com/"),
    );
  const opened = page.waitForEvent("popup");
  await page.click("#mail button.btn");
  const query = new URL((await draft).url()).searchParams;
  assert.equal(query.get("to"), "chistocleaningsupport@gmail.com");
  assert.equal(query.get("su"), "Расчёт уборки");
  assert.equal(
    query.get("body").replaceAll("\r\n", "\n"),
    await page.evaluate(() => navigator.clipboard.readText()),
  );
  await (await opened).close();
  await page.context().unroute("https://mail.google.com/**");
  await page.goBack();
  await page.goForward();
  await page.goto(base + "prices.html");
  await page.click(".reference summary");
  assert.equal(await page.locator(".reference td:visible").count(), 16);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
    0,
  );
  const prices = await page
    .locator(".tariffs td a")
    .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  assert.deepEqual(
    prices,
    objects.flatMap((s) =>
      s.rates.map((r, i) => "calculator.html?object=" + s.slug + "&kind=" + i),
    ),
  );
  await page.click("#garage tbody tr:nth-child(3) a");
  await page.waitForURL("**/calculator.html?object=garage&kind=2");
  await page.waitForSelector(".maquette.rendered", { timeout: 30000 });
  assert.equal(await page.inputValue("[name=kind]"), "2");
  assert.equal(
    await page.getAttribute(".maquette img", "src"),
    "assets/room-garage.webp",
  );
  await page.fill("[name=area]", "101.5");
  assert.equal(
    (await page.textContent("output")).replace(/\s/g, ""),
    "9135–12180₽",
  );
  const model = page.locator(".maquette canvas");
  const startView = await model.screenshot();
  await page.click(".turns button:last-child");
  await page.waitForTimeout(200);
  assert.ok(!startView.equals(await model.screenshot()));
  await page.click(".turns button:nth-child(2)");
  await page.waitForTimeout(200);
  assert.equal(
    await model.evaluate((el) => el.getContext("webgl2").getError()),
    0,
  );
  await page.goto(base);
  assert.equal(await page.locator("canvas").count(), 0);
  // Exercise the real GPU code even on CI machines that default to the light lens.
  // Use a controlled animation clock to reproduce sustained 50 ms frame times.
  const bundle = readdirSync("dist").find((file) =>
    /^glass-.*\.js$/.test(file),
  );
  const levels = await page.evaluate(async (url) => {
    const { start } = await import(url);
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
    const img = document.querySelector("#glass img");
    await img.decode();
    const normal = window.requestAnimationFrame;
    let next,
      scene,
      switched = false;
    window.requestAnimationFrame = (callback) => {
      next = callback;
      return 1;
    };
    try {
      scene = start(canvas, gl, img, 0, () => {
        switched = true;
      });
      const error = gl.getError();
      let now = performance.now();
      const draw = gl.drawElementsInstanced.bind(gl);
      const sizes = new Set();
      gl.drawElementsInstanced = (...args) => {
        sizes.add(args.at(-1));
        return draw(...args);
      };
      for (let i = 0; i < 20 && !switched; i++) next((now += 50));
      return { error, switched, tiers: sizes.size };
    } finally {
      scene?.dispose();
      window.requestAnimationFrame = normal;
    }
  }, base + bundle);
  assert.deepEqual(levels, { error: 0, switched: true, tiers: 2 });
  await page.locator("input[type=range]").press("ArrowRight");
  assert.equal(await page.inputValue("input[type=range]"), "47");
  await page.click(".modes button:last-child");
  const surface = page.locator(".compare canvas");
  const alpha = () =>
    surface.evaluate(
      (el) =>
        el.getContext("2d").getImageData(el.width / 2, el.height / 2, 1, 1)
          .data[3],
    );
  assert.equal(await alpha(), 255);
  await surface.click();
  assert.equal(await alpha(), 0);
  await page.click(".finish");
  await page.click(".finish");
  assert.equal(await alpha(), 255);
  await page.keyboard.press("Escape");
  assert.equal(await surface.count(), 0);
  assert.equal(await page.inputValue("input[type=range]"), "47");
  assert.equal(
    await page.textContent("#process article:nth-child(3) h3"),
    "Согласование",
  );
  assert.equal(
    await page.textContent(".faq details:last-child p"),
    "В Москве.",
  );
  await page.click("summary");
  assert.equal(await page.locator("details[open]").count(), 1);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForSelector("#glass canvas, #glass .lens", { timeout: 30000 });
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
  // Click at the actual position after resizing. Locator auto-scroll can
  // otherwise center sticky controls underneath the next chapter.
  const next = await page.locator(".next").boundingBox();
  await page.mouse.click(next.x + next.width / 2, next.y + next.height / 2);
  await page.waitForTimeout(1050);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.screenshot({ path: "output/stair.jpg" });
  assert.match(await page.getAttribute(".copy a", "href"), /kind=1$/);
  assert.equal(await page.textContent(".controls span"), "02");
  await page.click(".next");
  await page.waitForTimeout(1100);
  assert.equal(await page.textContent(".controls span"), "03");
  assert.match(await page.getAttribute(".copy a", "href"), /kind=3$/);
  await page.screenshot({ path: "output/dawn.jpg" });
  await page.click(".prev");
  await page.click(".prev");
  await page.waitForTimeout(1150);
  assert.equal(await page.locator("#glass img").count(), 1);
  assert.equal(await page.getAttribute(".copy a", "href"), "calculator.html");
  await page.mouse.move(1030, 350);
  await page.mouse.down();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "output/drop.jpg" });
  if (await page.locator("#glass .lens").count()) {
    assert.equal(await page.locator("#glass .lens.held").count(), 1);
    assert.equal(await page.locator("#glass canvas").count(), 0);
  } else {
    assert.equal(
      await page
        .locator("#glass canvas")
        .evaluate((canvas) => canvas.getContext("webgl2").getError()),
      0,
    );
  }
  await page.mouse.up();
  await page.click(".pause");
  assert.equal(await page.getAttribute(".pause", "aria-pressed"), "true");
  for (const y of [500, 1250, 3200, 700, 0]) {
    await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(220);
    await page.screenshot({ path: "output/motion-" + y + ".jpg" });
  }
  await page.click(".base a");
  await page.waitForFunction(() => !document.querySelector(".curtain").inert);
  await page.waitForTimeout(700);
  assert.equal(
    await page.evaluate(() => document.querySelector(".hero").inert),
    true,
  );
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForFunction(() => !document.querySelector(".hero").inert);
  await page.click(".copy a");
  await page.waitForURL("**/calculator.html");
  await page.waitForTimeout(150);
  await page.screenshot({ path: "output/transition.jpg" });
  await page.evaluate(() => document.activeViewTransition?.finished);
  await page.goBack();
  await page.waitForSelector(".copy");
  // An unsupported graphics context must never block the booking flow.
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (name, options) {
      return name === "webgl2" ? null : getContext.call(this, name, options);
    };
  });
  await page.goto(base + "calculator.html?object=warehouse&kind=1");
  await page.fill("[name=area]", "120");
  assert.equal(
    (await page.textContent("output")).replace(/\s/g, ""),
    "2400–3600₽",
  );
  assert.equal(await page.locator(".maquette canvas").count(), 0);
  assert.equal(await page.locator(".turns").isHidden(), true);
  await page.locator(".maquette img").evaluate((img) => img.decode());
  assert.equal(
    await page.getAttribute(".maquette img", "src"),
    "assets/room-warehouse.webp",
  );
  // Navigate before the previous transition settles, with a slow stylesheet.
  await page.route(/\/styles\.css\?v=/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  for (const name of ["prices", "services", "about", "contacts"]) {
    await page.evaluate(
      (name) =>
        document.querySelector('nav a[href="' + name + '.html"]').click(),
      name,
    );
    await page.waitForURL(base + name + ".html", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector("main h1");
  }
  await page.evaluate(() => document.activeViewTransition?.finished);
  assert.deepEqual(errors, []);
  console.log(
    "Passed routes, links, layouts, axe, prices, form, comparison, WebGL, scrolling and history",
  );
} finally {
  await browser.close();
  server.close();
}
