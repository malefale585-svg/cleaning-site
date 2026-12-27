import { objects, services, kinds, kind } from "./data.js";
const email = "chistocleaningsupport@gmail.com",
  tg = "https://t.me/+I_jhlzkfji1iYWJi";
const gmail = "https://mail.google.com/mail/";
const compose = (subject) =>
  gmail +
  "?view=cm&amp;fs=1&amp;to=" +
  email +
  (subject ? "&amp;su=" + encodeURIComponent(subject) : "");
const arrow =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12H21M13 4L21 12L13 20"/></svg>';
const logo = (icon) =>
  `<a class="brand" href="index.html"><img src="${icon}" width="42" height="42" alt="">Чисто</a>`;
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
const contactLinks = `<a href="${compose()}">${email}</a><a href="${tg}">Telegram ${arrow}</a>`;
// Declare cross-document transitions before the first external request.
// During rapid navigation Chromium can reveal the page before external CSS arrives.
const transitions =
  "<style>@media (hover:hover) and (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}</style>";
export function layout(file, [title, desc, body], url, files) {
  return `<!doctype html><html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${transitions}
<title>${title} — Чисто</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url(file)}"><meta property="og:url" content="${url(file)}">
<meta property="og:title" content="${title} — Чисто"><meta property="og:description" content="${desc}"><meta property="og:type" content="website"><meta property="og:image" content="${url("assets/tide.webp")}">
${file === "index.html" ? '<link rel="preload" href="assets/tide.webp" imagesrcset="assets/tide-small.webp 1120w, assets/tide.webp 1672w" imagesizes="100vw" as="image" fetchpriority="high">' : ""}<link rel="icon" href="${files.icon}"><link rel="preload" href="cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${files.style}"><script type="module" src="${files.script}"></script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Чисто", url: url("index.html"), email, areaServed: "Москва" })}</script>
</head><body id="top" class="${file === "index.html" ? "home" : "inner page-" + file.split(".")[0]}">
<a href="#main" class="skip">К содержанию</a>
<header>${logo(files.icon)}<nav id="nav">${Object.entries(nav)
    .map(
      ([f, label]) =>
        `<a href="${f}" ${file === f ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("")}</nav>
${action("Обсудить уборку", "contacts.html#request", "black")}<button class="menu" aria-label="Меню" aria-controls="nav" aria-expanded="false"><i></i><i></i></button></header>
<main id="main">${body}</main>
<footer id="contacts"><div class="foothead">${logo(files.icon)}<a href="#top">Наверх ↑</a></div>
<div class="links">${contactLinks}</div><div class="foothead"><span>© Чисто · Москва</span><a href="reviews.html">Отзывы</a><a href="index.html#process">Как работаем</a></div></footer>
</body></html>`;
}
const catalog = (all = false) =>
  `<div class="list">${services
    .filter((s) => all || !s.pending)
    .map(
      (s, i) =>
        `<a href="${s.slug}.html"><small>0${i + 1}</small>${s.pending ? "" : `<img class="thumb" loading="lazy" src="assets/space-${s.slug}.webp" width="72" height="72" alt="">`}<span>${s.name}</span>${s.pending ? "<small>Пока недоступно</small>" : ""}${arrow}</a>`,
    )
    .join("")}</div>`;
const process = `<section class="split" id="process"><div class="steps-intro"><h2>Как работаем</h2><a class="textlink" href="contacts.html#request">Обсудить задачу ${arrow}</a></div><div class="steps">${[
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
const comparison = `<section class="dark"><div class="sectionHead"><h2>До и после</h2><div class="modes" role="group" aria-label="Режим сравнения" hidden><button type="button" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 1V23M8 5H3V19H8M16 5H21V19H16"/></svg>Разделитель</button><button type="button" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 0 13Q9 12 10 3M19 0Q20 4 24 5Q20 6 19 10Q18 6 14 5Q18 4 19 0"/></svg>Протереть</button></div><p>Демонстрационная визуализация,<br>не фотография выполненной работы.</p></div>
<div class="compare"><img loading="lazy" src="assets/office.webp" srcset="assets/office-small.webp 800w, assets/office.webp 1536w" sizes="100vw" alt="Холл с чистым каменным полом"><img loading="lazy" src="assets/before.webp" srcset="assets/before-small.webp 800w, assets/before.webp 1536w" sizes="100vw" alt="Тот же холл со следами обуви и пылью"><span>До</span><span>После</span><i><svg viewBox="0 0 32 32" width="32" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 16H29M10 9L3 16L10 23M22 9L29 16L22 23"/></svg></i><input aria-label="Доля изображения до уборки" type="range" min="0" max="100" value="46"><div class="ring" hidden></div><div hidden class="gesture">Проведите по полу</div><button hidden class="finish" type="button">Очистить всё</button></div></section>`;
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
const closing = `<section class="end"><h2>Обсудим<br>уборку?</h2>${action("Оставить заявку", "contacts.html#request", "light")}</section>`;
const gallery = `<div class="gallery" aria-hidden="true">${services
  .filter((s) => !s.pending)
  .map(
    (s, i) =>
      `<img width="620" height="620" loading="lazy" src="assets/space-${s.slug}.webp" alt="" data-space="${s.slug}" class="${i === 0 ? "current" : ""}">`,
  )
  .join("")}</div>`;
const home = `<div class="journey"><div class="hero" aria-roledescription="Карусель" role="region" aria-label="Направления уборки">
<div id="glass" aria-hidden="true"><img src="assets/tide.webp" srcset="assets/tide-small.webp 1120w, assets/tide.webp 1672w" sizes="100vw" fetchpriority="high" alt=""></div>
<div class="copy">
<div class="eyebrow"><i></i>Коммерческий клининг <em></em> Москва</div>
<h1><span>Чистота</span> <span>для бизнеса<b>.</b></span></h1>
<p>Убираем офисы, студии и склады в Москве.<br>Разово или по вашему графику.</p>
${action()}</div>
<div class="hold" aria-hidden="true">Удерживайте</div><div class="base"><a href="#approach"><i>${arrow}</i>Листайте вниз</a>
<div class="controls" hidden><button class="pause" aria-label="Приостановить анимацию" hidden><i></i></button><span aria-live="polite">01</span><em></em>03<button class="prev" aria-label="Предыдущая сцена">${arrow}</button><button class="next" aria-label="Следующая сцена">${arrow}</button></div></div>
</div>
<section class="cinema" id="approach"><div class="frame"><img src="assets/stair.webp" srcset="assets/stair-small.webp 1120w, assets/stair.webp 1672w" sizes="100vw" loading="lazy" alt="Винтовая лестница в светлом атриуме"><div><div class="eyebrow"><i></i>Наш подход</div><h2>К открытию<br>всё готово<b>.</b></h2><p>До первой встречи, между сменами или после закрытия. Подберём время уборки, согласуем зоны и зафиксируем стоимость до начала работ.</p>${action("О компании", "about.html", "light")}</div></div></section></div>
<section id="services" class="showroom"><div class="sectionHead"><h2>Что убираем<b>.</b></h2><a class="textlink" href="services.html">Все направления ${arrow}</a></div><div class="exhibit">${gallery}${catalog()}</div></section>${comparison}${process}${faq}${closing}`;
const lead = (title, desc = "", cta = "") =>
  `<section class="lead"><h1>${title}<b>.</b></h1>${desc ? "<p>" + desc + "</p>" : ""}${cta}</section>`;
// Reference column from the original price list, commit e12bfed.
// Keep this separate from transactional data and the calculator bundle.
const reference = {
  office: ["40–60", "30–50", "90–150", "95–140"],
  salon: ["40–50", "30–45", "120–150", "180–200"],
  garage: ["45–60", "35–60", "80–150", "85–200"],
  warehouse: ["42–60", "32–45", "63–95", "68–100"],
};
const context = `<details class="reference"><summary>Рыночные ориентиры</summary>
<p>Для сравнения приводим диапазоны из стартового прайса по Москве в ₽/м² за выезд. Они могут меняться. В калькуляторе используются только ставки «Чисто» из таблиц выше.</p>
<div>${objects.map((s) => `<table><caption>${s.name}</caption><tbody>${reference[s.slug].map((rate, i) => `<tr><th scope="row">${kind(s, i)}</th><td>${rate}</td></tr>`).join("")}</tbody></table>`).join("")}</div></details>`;
const prices = `<section class="rate-book">
  <div class="sectionHead"><h2>Прайс за м²</h2><p>Нажмите на ставку, чтобы рассчитать<br>стоимость для вашей площади.</p></div>
  <div class="tariffs">${objects
    .map(
      (
        s,
      ) => `<article id="${s.slug}"><h3><a href="${s.slug}.html"><img loading="lazy" src="assets/space-${s.slug}.webp" width="72" height="72" alt="">${s.name} ${arrow}</a></h3>
   <table><thead><tr><th>Вид уборки</th><th>₽/м² за выезд</th></tr></thead><tbody>${s.rates.map(([a, b], i) => `<tr><th scope="row">${kind(s, i)}</th><td><a href="calculator.html?object=${s.slug}&amp;kind=${i}" aria-label="${s.name}, ${kind(s, i)}, ${a}–${b} ₽/м²">${a}–${b} ${arrow}</a></td></tr>`).join("")}</tbody></table>
  </article>`,
    )
    .join("")}</div>
  ${context}
  </section>
  <section class="split dark"><h2>Отдельный расчёт</h2><div class="extras"><p>Отдельно оцениваем мойку окон, химчистку мебели и ковров, удаление сложных пятен и технических загрязнений. Также уточняем цену очистки вытяжек и оборудования, высотных работ и механизированной мойки полов.</p><p>Минимальная стоимость заказа и скидки пока не утверждены. Заказы для клиник и общепита пока не принимаем.</p></div></section>`;
const fields = `<label>Помещение<select name="object">${objects.map((s) => `<option value="${s.slug}">${s.name}</option>`).join("")}</select></label>
<label>Вид уборки<select name="kind">${kinds.map((k, i) => `<option value="${i}">${k}</option>`).join("")}</select></label>
<label>Площадь, м²<input required type="number" step="0.01" min="0.01" max="10000000" inputmode="decimal" name="area" placeholder="Например, 120"></label>`;
const model = `<div class="studio"><div class="maquette"><img src="assets/room-office.webp" fetchpriority="high" draggable="false" alt=""></div>
<div class="turns" hidden><button type="button" value="-.35" aria-label="Повернуть влево">${arrow}</button><button type="button" value="0" aria-label="3D — вернуть исходный ракурс" title="Вернуть исходный ракурс">3D</button><button type="button" value=".35" aria-label="Повернуть вправо">${arrow}</button></div></div>`;
const calc = `<section class="configure"><div class="parameters"><h1>Калькулятор<b>.</b></h1>
<form id="calc" action="contacts.html#request">
${fields}
<div class="ruler"><input aria-label="Площадь до 2 000 м²" type="range" min="0" max="2000" step="5" value="0"><div><span>0 м²</span><span>2 000 м²</span></div></div>
</form></div>
<div class="quote">${model}
<div class="result"><div><h2>За один выезд</h2><p id="rate"></p></div><output aria-live="polite"></output>
<p>Предварительный расчёт. Точную цену согласуем после оценки помещения.</p>
<button form="calc" class="btn black" type="submit">Запросить точную цену ${arrow}</button></div></div><a class="textlink" href="prices.html">Сравнить тарифы ${arrow}</a></section>`;
const contacts = `<section class="connect"><div class="reach"><h1>Обсудим<br>уборку<b>?</b></h1><p>Работаем с компаниями в Москве. Расскажите, когда и где нужна уборка.</p><div class="links">${contactLinks}</div></div>
<form id="mail" action="${gmail}" method="get" target="_blank" rel="noopener noreferrer">
<input type="hidden" name="view" value="cm"><input type="hidden" name="fs" value="1"><input type="hidden" name="to" value="${email}"><input type="hidden" name="su" value="Расчёт уборки"><div id="request"></div>${fields}<label>Адрес, график и задачи<textarea name="details" maxlength="450" rows="3" placeholder="Что важно учесть при уборке?"></textarea></label>
<p id="summary" hidden></p>
<p>Откройте готовое письмо в Gmail или скопируйте заявку для другой почты или Telegram.</p>
<button class="btn black">Открыть Gmail ${arrow}</button><button type="button" class="textlink" id="copy">Скопировать заявку</button><p role="status"></p><textarea aria-label="Текст заявки" hidden readonly></textarea></form></section>`;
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
      `<section class="catalog showroom"><div class="exhibit">${gallery}${catalog(true)}</div></section>` +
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
    calc,
  ],
  "contacts.html": [
    "Контакты и заявка на клининг",
    "Напишите в Чисто по электронной почте или в Telegram, чтобы обсудить уборку помещения в Москве.",
    contacts,
  ],
  "about.html": [
    "О компании Чисто",
    "Как мы организуем коммерческий клининг в Москве и согласуем уборку с режимом работы объекта.",
    lead(
      "О компании",
      "Чисто — команда коммерческого клининга в Москве. Убираем офисы, салоны, автосервисы и склады. Готовим помещения к открытию после ремонта.",
    ) +
      '<img class="wide" src="assets/dawn.webp" srcset="assets/dawn-small.webp 1120w, assets/dawn.webp 1672w" sizes="100vw" alt="Утренний свет в офисе">' +
      process +
      closing,
  ],
  "reviews.html": [
    "Обратная связь и отзывы",
    "Поделитесь впечатлениями об уборке или обсудите обслуживание с командой Чисто.",
    lead(
      "Обратная связь",
      "Мы начинаем работу в Москве. Опубликованных отзывов пока нет. Если мы уже убирали у вас, расскажите, что понравилось и что стоит изменить.",
      action("Написать отзыв", compose("Отзыв")),
    ) + faq,
  ],
};
for (const s of services) {
  const query = s.rates ? "object=" + s.slug : "kind=3";
  pages[s.slug + ".html"] = [
    s.name + " · Клининг в Москве",
    s.intro,
    `<section class="lead ${s.pending ? "" : "detail"}"><div><a href="services.html" class="textlink">← Все услуги</a><h1>${s.name}<b>.</b></h1><p>${s.intro}</p>${s.pending ? "" : action("Рассчитать стоимость", "calculator.html?" + query)}</div>${s.pending ? "" : `<img class="portrait" src="assets/space-${s.slug}.webp" width="620" height="620" alt="">`}</section>
<section class="split dark"><div><h2>${s.pending ? "Ограничения" : "Что учесть"}</h2><p>${s.detail}</p></div>${s.pending ? action("Задать вопрос", compose("Вопрос об уборке"), "light") : "<ul>" + s.zones.map((z) => "<li>" + z + "</li>").join("") + "</ul>"}</section>${s.pending ? "" : process + closing.replace("contacts.html#request", "contacts.html?" + query + "#request")}`,
  ];
}
