import { objects, services, kinds, kind } from "./data.js";
const email = "malefale585@gmail.com",
  tg = "https://t.me/+sl7DTGOeQd0wMjQy";
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12H21M13 4L21 12L13 20"/></svg>';
const logo =
  '<a class="brand" href="index.html"><img src="favicon.svg" width="42" height="42" alt="">Чисто</a>';
const action = (
  text = "Рассчитать стоимость",
  href = "calculator.html",
  cls = "",
) => `<a class="btn ${cls}" href="${href}">${text} ${arrow}</a>`;
const nav = {
  "services.html": "Услуги",
  "prices.html": "Цены",
  "calculator.html": "Калькулятор",
  "about.html": "О компании",
  "contacts.html": "Контакты",
};
const contactLinks = `<a href="mailto:${email}">${email}</a><a href="${tg}">Telegram ${arrow}</a>`;
export function layout(file, [title, desc, body], url) {
  return `<!doctype html><html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} — Чисто</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url(file)}"><meta property="og:url" content="${url(file)}">
<meta property="og:title" content="${title} — Чисто"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${url("assets/office.webp")}">
${file === "index.html" ? '<link rel="preload" href="assets/glass.webp" as="image" fetchpriority="high">' : ""}<link rel="icon"  href="favicon.svg"><link rel="preload" href="cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css"><script type="module" src="main.js"></script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Чисто", url: url("index.html"), email, areaServed: "Москва" })}</script>
</head><body id="top" class="${file === "index.html" ? "home" : ""}">
<a href="#main" class="skip">К содержанию</a>
<header>${logo}<nav id="nav">${Object.entries(nav)
    .map(
      ([f, label]) =>
        `<a href="${f}" ${file === f ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</nav>
${action("Связаться", "contacts.html#request", "black")}<button class="menu" aria-label="Меню" aria-controls="nav" aria-expanded="false"><i></i><i></i></button></header>
<main id="main">${body}</main>
<footer id="contacts"><div class="foothead">${logo}<a href="#top">Наверх ↑</a></div>
<div class="links">${contactLinks}</div><div class="foothead"><span>© Чисто · Москва</span><a href="reviews.html">Отзывы</a><a href="index.html#process">Как работаем</a></div></footer>
</body></html>`;
}
const catalog = (all = false) =>
  `<div class="list">${services
    .filter((s) => all || !s.pending)
    .map(
      (s, i) =>
        `<a href="${s.slug}.html"><small>0${i + 1}</small><span>${s.name}</span>${s.pending ? "<small>Пока недоступно</small>" : ""}${arrow}</a>`,
    )
    .join("")}</div>`;
const process = `<section class="split" id="process"><h2>Как работаем</h2><div class="steps">${[
  ["Заявка", "Расскажите о помещении, его площади и удобном времени уборки."],
  [
    "Оценка объекта",
    "Уточняем состояние поверхностей, список помещений и условия доступа.",
  ],
  [
    "Предложение",
    "Согласуем стоимость, перечень работ и график до первого выезда.",
  ],
  [
    "Начало работ",
    "Приступаем к уборке и остаёмся на связи, если нужно изменить график или состав работ.",
  ],
]
  .map(
    ([a, b], i) =>
      `<article><small>0${i + 1}</small><div><h3>${a}</h3><p>${b}</p></div></article>`,
  )
  .join("")}</div></section>`;
const comparison = `<section class="dark"><div class="sectionHead"><h2>До и после</h2><p>Демонстрационная визуализация,<br>не фотография выполненной работы.</p></div>
<div class="compare"><img loading="lazy" src="assets/office.webp" srcset="assets/office-small.webp 800w, assets/office.webp 1536w" sizes="100vw" alt="Холл с чистым каменным полом"><img loading="lazy" src="assets/before.webp" srcset="assets/before-small.webp 800w, assets/before.webp 1536w" sizes="100vw" alt="Тот же холл со следами обуви и пылью"><span>До</span><span>После</span><i><svg viewBox="0 0 32 32" width="32" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 16H29M10 9L3 16L10 23M22 9L29 16L22 23"/></svg></i><input aria-label="Доля изображения до уборки" type="range" min="0" max="100" value="46"></div></section>`;
const faq = `<section class="split"><h2>Частые вопросы</h2><div>${[
  [
    "Можно заказать разовую уборку?",
    "Да. Например, генеральную уборку перед открытием или уборку после ремонта. Для постоянного обслуживания согласуем график.",
  ],
  [
    "Когда станет известна точная цена?",
    "После оценки объекта. Для предварительного расчёта выберите помещение, тип уборки и введите площадь в калькуляторе.",
  ],
  [
    "Что оплачивается отдельно?",
    "Мойка окон, химчистка мебели и ковров, удаление стойких пятен, очистка оборудования и вытяжек, высотные работы и механизированная мойка полов.",
  ],
  [
    "Где вы работаете?",
    "Обслуживаем коммерческие помещения в Москве. Укажите адрес или район в запросе на расчёт.",
  ],
]
  .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
  .join("")}</div></section>`;
const closing = `<section class="end"><h2>Обсудим уборку?</h2>${action("Оставить заявку", "contacts.html#request", "black")}</section>`;
const home = `<div class="hero">
<div class="copy"><div class="eyebrow"><i></i>Коммерческий клининг · Москва</div>
<h1><span>Чистота</span> <span>для бизнеса<b>.</b></span></h1>
<p>Убираем офисы, студии и склады в Москве. Разово или по вашему графику.</p>
${action()}</div>
<div class="art" aria-hidden="true"><div class="shadow"></div><div id="glass"></div></div>
<div class="base"><a href="#approach"><i>${arrow}</i>Листайте вниз</a>
<div class="controls" hidden><button class="pause" aria-label="Приостановить анимацию"><i></i></button><span aria-live="polite">01</span><em></em>03<button class="prev" aria-label="Предыдущая форма">${arrow}</button><button class="next" aria-label="Следующая форма">${arrow}</button></div></div></div>
<section id="approach" class="cinema"><div class="frame"><img src="assets/office.webp" srcset="assets/office-small.webp 800w, assets/office.webp 1536w" sizes="100vw" loading="lazy" alt="Солнечный интерьер офиса"><div><h2>Уборка в ритме<br>вашей компании</h2><p>Согласуем время, зоны уборки и стоимость до начала работ. Меняется расписание? Обсудим новый график напрямую.</p>${action("О компании", "about.html", "light")}</div></div></section>
<section id="services" class="split"><div><h2>Услуги</h2><a class="textlink" href="services.html">Все направления ${arrow}</a></div>${catalog()}</section>${comparison}${process}${faq}${closing}`;
const lead = (title, desc = "", cta = "") =>
  `<section class="lead"><h1>${title}<b>.</b></h1>${desc ? "<p>" + desc + "</p>" : ""}${cta}</section>`;
const prices = `<section class="prices">${objects.map((s) => `<article><h2><a href="${s.slug}.html">${s.name} ${arrow}</a></h2><table><thead><tr><th>Вид уборки</th><th>₽/м² за выезд</th></tr></thead><tbody>${s.rates.map(([a, b], i) => `<tr><th scope="row">${kind(s, i)}</th><td>${a}–${b}</td></tr>`).join("")}</tbody></table>${action("Рассчитать", "calculator.html?object=" + s.slug, "black")}</article>`).join("")}</section>
<section class="split dark"><h2>Отдельный расчёт</h2><p>Мойка окон, химчистка мебели и ковров, технические загрязнения, сложные пятна, очистка вытяжек и оборудования, высотные работы и механизированная мойка полов согласовываются отдельно. Заказы для клиник и общепита пока не принимаем.</p></section>`;
const fields = `<label>Тип помещения<select name="object">${objects.map((s) => `<option value="${s.slug}">${s.name}</option>`).join("")}</select></label>
<label>Вид уборки<select name="kind">${kinds.map((k, i) => `<option value="${i}">${k}</option>`).join("")}</select></label>
<label>Площадь, м²<input required type="number" step="0.01" min="0.01" max="10000000" inputmode="decimal" name="area" placeholder="Например, 120"></label>`;
const calc = `<section class="split tool"><form id="calc" action="contacts.html#request">${fields}<button class="btn">Запросить точную цену ${arrow}</button></form><div class="estimate"><h2>За один выезд</h2><output aria-live="polite"></output><p id="rate"></p><p>Предварительная стоимость. Итог зависит от состояния помещения и списка работ.</p><a class="textlink" href="prices.html">Все тарифы ${arrow}</a></div></section>`;
const contacts = `<section class="split tool"><div class="links">${contactLinks}<p>Подготовьте письмо и отправьте его из своей почты. Можно скопировать текст для Telegram.</p></div>
<form id="mail" data-email="${email}"><div id="request"></div>${fields}<label>Адрес, график и задачи<textarea name="details" maxlength="450" rows="4" placeholder="Что важно учесть при уборке?"></textarea></label>
<button class="btn">Открыть почту ${arrow}</button><button type="button" class="textlink" id="copy">Скопировать заявку</button><p role="status"></p><textarea aria-label="Текст заявки" hidden readonly></textarea></form></section>`;
export const pages = {
  "index.html": [
    "Коммерческий клининг в Москве",
    "Обслуживание офисов, студий, складов и автосервисов в Москве. Разовые и регулярные уборки, цены за выезд и индивидуальный расчёт.",
    home,
  ],
  "services.html": [
    "Услуги клининга для бизнеса",
    "Каталог услуг Чисто в Москве. Состав работ, особенности объектов и условия обслуживания.",
    lead("Услуги", "Выберите тип помещения или уборку после ремонта.") +
      `<section class="catalog">${catalog(true)}</section>` +
      closing,
  ],
  "prices.html": [
    "Цены на уборку в Москве",
    "Стартовые ставки Чисто за квадратный метр по типам объектов и уборки.",
    lead(
      "Цены на уборку",
      "Стартовые тарифы за один выезд в Москве. Точную цену согласуем после оценки объекта.",
      action(),
    ) +
      prices +
      closing,
  ],
  "calculator.html": [
    "Калькулятор стоимости уборки",
    "Рассчитайте диапазон стоимости одного выезда по площади объекта, типу помещения и виду уборки.",
    lead("Калькулятор") + calc,
  ],
  "contacts.html": [
    "Контакты и заявка на клининг",
    "Напишите в Чисто по электронной почте или в Telegram, чтобы обсудить уборку помещения в Москве.",
    lead("Связаться с нами") + contacts,
  ],
  "about.html": [
    "О компании Чисто",
    "Как мы организуем коммерческий клининг в Москве и согласуем уборку с режимом работы объекта.",
    lead(
      "О компании",
      "Чисто — команда коммерческого клининга в Москве. Убираем офисы, салоны, автосервисы и склады. Готовим помещения к открытию после ремонта.",
    ) +
      '<img class="wide" src="assets/office.webp" srcset="assets/office-small.webp 800w, assets/office.webp 1536w" sizes="100vw" alt="Иллюстрация светлой приёмной офиса">' +
      process +
      closing,
  ],
  "reviews.html": [
    "Обратная связь и отзывы",
    "Поделитесь впечатлениями об уборке или обсудите обслуживание с командой Чисто.",
    lead(
      "Обратная связь",
      "Мы начинаем работу в Москве. Опубликованных отзывов пока нет. Если мы уже убирали у вас, расскажите, что понравилось и что стоит изменить.",
      action("Написать отзыв", "mailto:" + email + "?subject=Отзыв"),
    ) + faq,
  ],
};
for (const s of services) {
  const query = s.rates ? "object=" + s.slug : "kind=3";
  pages[s.slug + ".html"] = [
    s.name + " · Клининг в Москве",
    s.intro,
    `<section class="lead"><a href="services.html" class="textlink">← Все услуги</a><h1>${s.name}<b>.</b></h1><p>${s.intro}</p>${s.pending ? "" : action("Рассчитать стоимость", "calculator.html?" + query)}</section>
<section class="split dark"><div><h2>${s.pending ? "Ограничения" : "Что учесть"}</h2><p>${s.detail}</p></div>${s.pending ? action("Задать вопрос", "mailto:" + email, "light") : "<ul>" + s.zones.map((z) => "<li>" + z + "</li>").join("") + "</ul>"}</section>${s.pending ? "" : process + closing.replace("contacts.html#request", "contacts.html?" + query + "#request")}`,
  ];
}
