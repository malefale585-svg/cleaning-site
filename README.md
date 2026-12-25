# Чисто

Статический сайт коммерческого клининга для Москвы. Нужны Node.js 24 и Python 3 для локального сервера.

- `npm ci --ignore-scripts` устанавливает зависимости.
- `npm run dev` собирает сайт и запускает сервер на порту 8000. После правок повторите `npm run build`.
- `npm test` собирает сайт и проверяет его под префиксом /cleaning-site/ в Chromium через Playwright и axe-core. Используется CHROME_PATH, системный /usr/bin/chromium или браузер из `npx playwright install chromium`. Скриншоты сохраняются в output/.
- `npm run build` создаёт dist/. Для другого домена задайте SITE_URL с полным HTTPS-адресом и завершающим слешем перед сборкой.

Тарифы в src/data.js приведены за один выезд и м². Статус pending исключает направление из заказа. Разметка и каналы связи находятся в src/pages.js. Форма готовит письмо в клиенте посетителя или копирует текст. Сервер не собирает заявки.

За сцену отвечает src/glass.js (Three.js и GLSL), за прокрутку — src/motion.js (GSAP и ScrollTrigger). При экономии трафика, отключении движения или недоступности WebGL используется кадр из сцены. Интерьер и его версия до уборки созданы для иллюстрации и не являются портфолио. Manrope распространяется по OFL, Three.js по MIT, GSAP по [стандартной лицензии](https://gsap.com/standard-license/).

## GitHub Pages

В режиме публикации из корня main запускайте `npm run pages` перед коммитом и включайте обновлённые статические файлы. Исходники правьте в src/. Проверки GitHub Actions выполняются для main и pull request. В режиме GitHub Actions workflow сам развёртывает dist/ после проверки. Адрес проекта — https://malefale585-svg.github.io/cleaning-site/.
