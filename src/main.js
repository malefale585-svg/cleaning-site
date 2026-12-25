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
  function update() {
    const s = objects.find((o) => o.slug === object.value);
    type.options[1].textContent = kind(s, 1);
    const rates = s.rates[type.value];
    if ($("#calc")) {
      $("output").textContent = area.validity.valid
        ? rates.map((x) => number(x * area.valueAsNumber)).join(" – ") + " ₽"
        : "Введите площадь";
      $("#rate").textContent = rates.join("–") + " ₽/м²";
    }
    return [
      "Здравствуйте! Прошу рассчитать стоимость уборки.",
      s.name + ", " + area.value + " м²",
      kind(s, Number(type.value)),
      details?.value,
    ]
      .filter(Boolean)
      .join("\n");
  }
  form.oninput = update;
  update();
  if ($("#mail")) {
    const status = $("[role=status]");
    form.onsubmit = (e) => {
      e.preventDefault();
      location.href =
        "mailto:" +
        form.dataset.email +
        "?subject=" +
        encodeURIComponent("Расчёт уборки") +
        "&body=" +
        encodeURIComponent(update());
      status.textContent =
        "Отправьте письмо в почтовом приложении. Если оно не открылось, скопируйте заявку и напишите нам напрямую.";
    };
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
const slider = $(".compare input");
if (slider)
  slider.oninput = () =>
    slider.parentElement.style.setProperty("--x", slider.value + "%");
const media = matchMedia("(prefers-reduced-motion: reduce)");
if ($("#glass")) {
  let dispose,
    motion,
    generation = 0;
  function syncMotion() {
    const id = ++generation;
    dispose?.();
    motion?.();
    dispose = motion = null;
    if (media.matches) return;
    import("./motion.js").then((m) => {
      if (generation === id) motion = m.start();
    });
    if (navigator.connection?.saveData) return;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
    });
    if (context)
      import("./glass.js")
        .then((m) => {
          if (generation === id) dispose = m.start(canvas, context);
        })
        .catch(() => canvas.remove());
  }
  media.onchange = syncMotion;
  syncMotion();
}
