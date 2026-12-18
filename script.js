// Общие интерактивные функции и навигация без полной перезагрузки страницы.
function initPage() {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.nav');

  if (menuButton && navigation) {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  }

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
}

async function loadPage(url, addHistory = true) {
  const targetUrl = new URL(url, window.location.href);

  try {
    const response = await fetch(targetUrl.href, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    if (!response.ok) throw new Error('Не удалось загрузить страницу');

    const html = await response.text();
    const nextDocument = new DOMParser().parseFromString(html, 'text/html');

    // Меняем содержимое, не перезагружая сам документ и общие CSS/JS.
    document.body.innerHTML = nextDocument.body.innerHTML;
    document.title = nextDocument.title || document.title;

    const nextDescription = nextDocument.querySelector('meta[name="description"]');
    const currentDescription = document.querySelector('meta[name="description"]');
    if (nextDescription && currentDescription) {
      currentDescription.setAttribute('content', nextDescription.content);
    }

    if (addHistory) {
      history.pushState({}, '', targetUrl.pathname + targetUrl.search + targetUrl.hash);
    }

    initPage();

    if (targetUrl.hash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(targetUrl.hash.slice(1)));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  } catch (error) {
    // Если fetch недоступен, сохраняем обычную навигацию как запасной вариант.
    window.location.href = targetUrl.href;
  }
}

// Делегирование событий сохраняет работу после подмены содержимого body.
document.addEventListener('click', (event) => {
  const menuButton = event.target.closest('.menu-toggle');
  if (menuButton) {
    const navigation = document.querySelector('.nav');
    if (!navigation) return;
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    return;
  }

  const link = event.target.closest('a');
  if (!link) return;

  // Почта, внешние сайты, скачивания и ссылки с target работают штатно.
  if (link.target || link.hasAttribute('download') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const targetUrl = new URL(link.href, window.location.href);
  if (targetUrl.origin !== window.location.origin) return;
  if (!/\\.html?$/.test(targetUrl.pathname) && !targetUrl.pathname.endsWith('/')) return;

  // Якорь на текущей странице оставляем нативному браузеру.
  if (targetUrl.pathname === window.location.pathname && targetUrl.hash) return;
  if (targetUrl.pathname === window.location.pathname && !targetUrl.hash) return;

  event.preventDefault();
  loadPage(targetUrl.href);
});

window.addEventListener('popstate', () => {
  loadPage(window.location.href, false);
});

initPage();
