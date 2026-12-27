import { lens } from "./lens.js";
import { compare } from "./compare.js";
import { objects, kind } from "./data.js";
const $ = (s) => document.querySelector(s);
const menu = $(".menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", String(open));
  if (open) $("#nav a").focus();
}
menu.onclick = () => toggle(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) toggle(false);
});
const form = $("form");
if (form) {
  const { object, area, kind: type, details } = form.elements;
  const params = new URLSearchParams(location.search);
  for (const field of [object, area, type]) {
    const candidate = params.get(field.name);
    if (
      candidate &&
      (!field.options ||
        Array.from(field.options).some((o) => o.value === candidate))
    )
      field.value = candidate;
  }
  const number = (x) => x.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  const ruler = $(".ruler input");
  if (ruler) {
    ruler.oninput = () => {
      area.value = ruler.value === "0" ? "" : ruler.value;
    };
    const view = $(".maquette");
    if (!navigator.connection?.saveData) {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
      });
      if (context)
        import("./model.js")
          .then((m) => m.mount(view, object, canvas, context))
          .catch(() => view.classList.remove("rendered"));
    }
  }
  function update() {
    const s = objects.find((o) => o.slug === object.value);
    if (type.options[1].textContent !== kind(s, 1))
      type.options[1].textContent = kind(s, 1);
    const rates = s.rates[type.value];
    const total = area.validity.valid
      ? rates.map((x) => number(x * area.valueAsNumber)).join(" – ") + " ₽"
      : "";
    if ($("#calc")) {
      const poster = $(".maquette img");
      const src = "assets/room-" + s.slug + ".webp";
      if (poster.getAttribute("src") !== src) poster.src = src;
      ruler.value = String(Math.min(2000, area.valueAsNumber || 0));
      ruler.style.setProperty("--fill", (100 * ruler.value) / 2000 + "%");
      $(".configure .textlink").href = "prices.html#" + s.slug;
      const output = $("output");
      const price = total || "Введите площадь";
      if (output.textContent !== price) output.textContent = price;
      $("#rate").textContent = rates.join("–") + " ₽/м²";
    } else {
      $("#summary").hidden = !total;
      $("#summary").textContent = "Ориентир за выезд — " + total;
    }
    return [
      "Здравствуйте! Прошу рассчитать стоимость уборки.",
      s.name + ", " + area.value + " м²",
      kind(s, Number(type.value)),
      details?.value,
      total && "Предварительный расчёт за выезд — " + total,
    ]
      .filter(Boolean)
      .join("\n");
  }
  form.oninput = update;
  window.addEventListener("pageshow", update);
  update();
  if ($("#mail")) {
    const status = $("[role=status]");
    form.addEventListener("input", () => {
      status.textContent = "";
      $("textarea[readonly]").hidden = true;
    });
    // Let the browser open Gmail as a normal form navigation.
    form.addEventListener("formdata", ({ formData }) => {
      for (const field of [object, type, area, details])
        formData.delete(field.name);
      formData.set("body", update());
    });
    $("#copy").onclick = async () => {
      if (!form.reportValidity()) return;
      try {
        await navigator.clipboard.writeText(update());
        status.textContent = "Заявка скопирована.";
      } catch {
        const box = $("textarea[readonly]");
        box.hidden = false;
        box.value = update();
        box.select();
        status.textContent = "Скопируйте выделенный текст.";
      }
    };
  }
}
if ($(".compare")) compare($(".compare"));

if ($(".steps")) {
  const steps = [...document.querySelectorAll(".steps article")];
  const marker = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        entry.target.classList.toggle(
          "reached",
          entry.isIntersecting || entry.boundingClientRect.top < 0,
        );
    },
    { threshold: 0.7 },
  );
  steps.forEach((el) => marker.observe(el));
}
const media = matchMedia("(prefers-reduced-motion: reduce)");
for (const item of document.querySelectorAll(".showroom .list a")) {
  const space = item.getAttribute("href").split(".")[0];
  const show = () => {
    const gallery = $(".gallery");
    if (!gallery.querySelector('[data-space="' + space + '"]')) return;
    for (const image of gallery.children)
      image.classList.toggle("current", image.dataset.space === space);
  };
  item.addEventListener("pointerenter", show);
  item.addEventListener("focus", show);
}

if ($("#glass")) {
  const root = $("#glass"),
    controls = $(".controls"),
    pause = $(".pause"),
    copy = $(".copy");
  const chapters = [
    {
      image: "tide",
      title: ["Чистота", "для бизнеса"],
      copy: [
        "Убираем офисы, студии и склады в Москве.",
        "Разово или по вашему графику.",
      ],
      query: "",
    },
    {
      image: "stair",
      title: ["Уборка", "по графику"],
      copy: [
        "Поддерживаем порядок в рабочих зонах,",
        "переговорных и на ресепшене.",
      ],
      query: "?kind=1",
    },
    {
      image: "dawn",
      title: ["Чисто после", "ремонта"],
      copy: ["Удаляем строительную пыль и готовим", "помещение к открытию."],
      query: "?kind=3",
    },
  ];
  let index = 0,
    stopMotion,
    water,
    generation = 0,
    paused = false;
  controls.hidden = false;
  function cycle(direction) {
    index = (index + direction + chapters.length) % chapters.length;
    const chapter = chapters[index];
    root.dataset.scene = chapter.image;
    pause.hidden = index !== 0 || !water;
    hint.classList.remove("show");
    const old = root.querySelector("img");
    const img = new Image();
    img.alt = "";
    img.srcset =
      "assets/" +
      chapter.image +
      "-small.webp 1120w, assets/" +
      chapter.image +
      ".webp 1672w";
    img.src = "assets/" + chapter.image + ".webp";
    img.onload = () => {
      if (chapter !== chapters[index] || old !== root.querySelector("img"))
        return;
      root.prepend(img);
      if (!media.matches) {
        old.getAnimations().forEach((animation) => animation.finish());
        img.animate(
          [
            { clipPath: "circle(0% at 75% 42%)" },
            { clipPath: "circle(110% at 75% 42%)" },
          ],
          { duration: 940, easing: "cubic-bezier(.68,0,.18,1)" },
        ).onfinish = () => old.remove();
        // Keep the new picture first for interruption by another input.

        old.style.zIndex = "0";
        img.style.zIndex = "1";
      } else old.remove();
      water?.change(img, index);
    };
    const lines = copy.querySelectorAll("h1 span");
    lines[0].textContent = chapter.title[0];
    lines[1].firstChild.nodeValue = chapter.title[1];
    copy
      .querySelector("p")
      .replaceChildren(
        chapter.copy[0],
        document.createElement("br"),
        chapter.copy[1],
      );
    copy.querySelector("a").href = "calculator.html" + chapter.query;
    if (!media.matches) {
      for (const [i, el] of [...lines, copy.querySelector("p")].entries()) {
        el.animate(
          [
            {
              opacity: 0,
              transform: "translateX(" + direction * 28 + "px)",
              filter: "blur(8px)",
            },
            { opacity: 1, transform: "none", filter: "blur(0px)" },
          ],
          {
            duration: 610,
            delay: i * 65,
            easing: "cubic-bezier(.2,.8,.2,1)",
            fill: "backwards",
          },
        );
      }
    }
    controls.querySelector("span").textContent = "0" + (index + 1);
    controls.style.setProperty("--fraction", (index + 1) / 3);
    controls.setAttribute("aria-label", chapter.title.join(" "));
  }
  $(".next").onclick = () => cycle(1);
  $(".prev").onclick = () => cycle(-1);
  let finger;
  root.onpointerdown = (e) => {
    if (e.pointerType === "touch") finger = [e.clientX, e.clientY];
  };
  root.onpointerup = (e) => {
    if (
      finger &&
      Math.abs(e.clientY - finger[1]) < 55 &&
      Math.abs(e.clientX - finger[0]) > 60
    )
      cycle(e.clientX < finger[0] ? 1 : -1);
    finger = null;
  };
  root.onpointercancel = () => {
    finger = null;
  };
  const hint = $(".hold");
  root.addEventListener("pointermove", (e) => {
    if (
      e.pointerType !== "mouse" ||
      index !== 0 ||
      paused ||
      !water ||
      e.buttons ||
      e.clientX < innerWidth * 0.55
    ) {
      hint.classList.remove("show");
      return;
    }
    hint.style.transform =
      "translate3d(" +
      Math.min(innerWidth - 142, e.clientX + 18) +
      "px," +
      Math.min(root.clientHeight - 80, e.clientY + 18) +
      "px,0)";
    hint.classList.add("show");
  });
  for (const event of ["pointerleave", "pointerdown"])
    root.addEventListener(event, () => hint.classList.remove("show"));
  pause.onclick = () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.setAttribute(
      "aria-label",
      paused ? "Продолжить анимацию" : "Приостановить анимацию",
    );
    water?.pause(paused);
  };
  function syncMotion() {
    const id = ++generation;
    stopMotion?.();
    water?.dispose();
    stopMotion = water = null;
    pause.hidden = true;
    if (media.matches) return;
    function lightweight() {
      if (id !== generation) return;
      water?.dispose();
      root.classList.add("lite");
      water = lens(root);
      pause.hidden = index !== 0;
      water.pause(paused);
    }
    const limited =
      navigator.connection?.saveData ||
      navigator.hardwareConcurrency <= 4 ||
      navigator.deviceMemory <= 4 ||
      sessionStorageLite();
    const canvas = document.createElement("canvas");
    const context =
      !limited &&
      canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: true,
      });
    const ext = context && context.getExtension("WEBGL_debug_renderer_info");
    const lite =
      !context ||
      Boolean(
        ext &&
        /swiftshader|llvmpipe|software|basic render|lavapipe/i.test(
          context.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        ),
      );
    root.classList.toggle("lite", lite);
    import("./motion.js").then((m) => {
      if (generation === id) stopMotion = m.start(lite);
    });
    if (lite) {
      if (context) context.getExtension("WEBGL_lose_context")?.loseContext();
      lightweight();
      return;
    }
    const img = root.querySelector("img");
    Promise.all([import("./glass.js"), img.decode()])
      .then(([m]) => {
        if (generation !== id) return;
        water = m.start(
          canvas,
          context,
          root.querySelector("img"),
          index,
          () => {
            if (id !== generation) return;
            try {
              sessionStorage.setItem("chisto-lite", "1");
            } catch {}
            lightweight();
          },
        );
        pause.hidden = index !== 0;
        if (paused) water.pause(true);
      })
      .catch(() => {
        canvas.remove();
        lightweight();
      });
  }
  function sessionStorageLite() {
    try {
      return sessionStorage.getItem("chisto-lite") === "1";
    } catch {
      return false;
    }
  }
  media.onchange = syncMotion;
  syncMotion();
}
