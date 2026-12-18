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

  initMotion();
  initScrollEffects();
  initServicesCarousel();
}

async function loadPage(url, addHistory = true) {
  const targetUrl = new URL(url, window.location.href);
  const currentUrl = new URL(window.location.href);

  try {
    const response = await fetch(targetUrl.href, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' }
    });
    if (!response.ok) throw new Error('Не удалось загрузить страницу');

    const html = await response.text();
    const nextDocument = new DOMParser().parseFromString(html, 'text/html');

    const applyPage = () => {
      document.body.innerHTML = nextDocument.body.innerHTML;
      document.title = nextDocument.title || document.title;

      const nextDescription = nextDocument.querySelector('meta[name="description"]');
      const currentDescription = document.querySelector('meta[name="description"]');
      if (nextDescription && currentDescription) {
        currentDescription.setAttribute('content', nextDescription.content);
      }

      if (addHistory && targetUrl.href !== currentUrl.href) {
        window.history.pushState({}, '', targetUrl.href);
      }

      initPage();
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const transition = document.startViewTransition(applyPage);
      await transition.finished;
    } else {
      document.documentElement.classList.add('page-is-changing');
      applyPage();
      requestAnimationFrame(() => {
        document.documentElement.classList.remove('page-is-changing');
        document.documentElement.classList.add('page-has-entered');
        window.setTimeout(() => document.documentElement.classList.remove('page-has-entered'), 500);
      });
    }

    if (targetUrl.hash) {
      requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(targetUrl.hash.slice(1)));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  } catch (error) {
    // Если fetch недоступен, сохраняем обычную навигацию как запасной вариант.
    window.location.href = targetUrl.href;
  }
}


// Lightweight scroll progress and header state.
function initScrollEffects() {
  let progress = document.querySelector('.scroll-progress');
  if (!progress) {
    progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.prepend(progress);
  }

  if (window.__cleanScrollHandler) {
    window.removeEventListener('scroll', window.__cleanScrollHandler);
  }

  const updateScrollState = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, amount))})`;
    document.documentElement.classList.toggle('has-scrolled', window.scrollY > 24);
  };

  window.__cleanScrollHandler = updateScrollState;
  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
}

// Reveal content as it enters the viewport and add restrained hero parallax.
function initMotion() {
  const motionSelectors = [
    '.hero-copy > *', '.hero-art', '.section-heading', '.service-card',
    '.approach-visual', '.approach-copy > *', '.process-item',
    '.contact-grid > *', '.page-hero .container > *', '.page-intro > *',
    '.detail-card', '.review-empty', '.page-cta-inner > *'
  ];
  const elements = [...new Set(motionSelectors.flatMap(selector => [...document.querySelectorAll(selector)]))];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (elements.length && !reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });

    elements.forEach((element, index) => {
      element.classList.add('motion-item');
      element.style.setProperty('--motion-delay', `${Math.min(index % 5, 4) * 75}ms`);
      if (element.matches('.hero-art, .approach-visual, .contact-grid > :first-child')) {
        element.classList.add('motion-left');
      } else if (element.matches('.contact-grid > :last-child')) {
        element.classList.add('motion-right');
      }
      observer.observe(element);
    });
  }

  const heroArt = document.querySelector('.hero-art');
  if (heroArt && !reducedMotion) {
    // Запускаем одноразовое построение сцены только после появления hero в области просмотра.
    const revealScene = () => heroArt.classList.add('scene-ready');
    if ('IntersectionObserver' in window) {
      const sceneObserver = new IntersectionObserver((entries, observer) => {
        if (entries.some(entry => entry.isIntersecting)) {
          revealScene();
          observer.disconnect();
        }
      }, { threshold: 0.2 });
      sceneObserver.observe(heroArt);
    } else {
      revealScene();
    }
  }

  if (heroArt && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let frame = 0;
    heroArt.addEventListener('pointermove', event => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        heroArt.style.setProperty('--parallax-x', `${x * 9}px`);
        heroArt.style.setProperty('--parallax-y', `${y * 9}px`);
        heroArt.style.setProperty('--scene-shift-x', `${x * -2}px`);
        heroArt.style.setProperty('--scene-shift-y', `${y * -2}px`);
      });
    });
    heroArt.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      heroArt.style.setProperty('--parallax-x', '0px');
      heroArt.style.setProperty('--parallax-y', '0px');
      heroArt.style.setProperty('--scene-shift-x', '0px');
      heroArt.style.setProperty('--scene-shift-y', '0px');
    });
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

  if (link.closest('.nav')) {
    const nav = link.closest('.nav');
    const toggle = document.querySelector('.menu-toggle');
    nav.classList.remove('open');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
    }
  }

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

// Accessible premium services carousel. Re-initialized after SPA page swaps.
function initServicesCarousel() {
  const root = document.querySelector('[data-services-carousel]');
  if (!root || root.dataset.initialized === 'true') return;
  root.dataset.initialized = 'true';
  const viewport = root.querySelector('.carousel-viewport');
  const track = root.querySelector('.carousel-track');
  const slides = [...root.querySelectorAll('.service-slide')];
  const dots = [...root.querySelectorAll('.carousel-dot')];
  const prev = root.querySelector('.carousel-prev');
  const next = root.querySelector('.carousel-next');
  const counter = root.querySelector('[data-current-slide]');
  if (!viewport || !track || !slides.length) return;
  let active = 0;
  let pointerStart = null;
  let resizeFrame = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const render = (animate = true) => {
    const slide = slides[active];
    if (!slide) return;
    if (!animate || reduced) track.style.transition = 'none';
    const offset = viewport.clientWidth / 2 - (slide.offsetLeft + slide.offsetWidth / 2);
    track.style.transform = `translate3d(${offset}px,0,0)`;
    if (!animate || reduced) {
      requestAnimationFrame(() => { track.style.transition = ''; });
    }
    slides.forEach((item,index) => {
      const current = index === active;
      item.classList.toggle('is-active',current);
      item.setAttribute('aria-hidden',String(!current));
      item.setAttribute('aria-label',`Услуга ${index+1} из ${slides.length}${current?', текущая':''}`);
      item.inert = !current;
    });
    dots.forEach((dot,index) => {
      const current = index === active;
      dot.classList.toggle('is-active',current);
      dot.setAttribute('aria-current',String(current));
    });
    if (counter) counter.textContent = String(active+1).padStart(2,'0');
  };
  const go = (index) => {
    active = (index + slides.length) % slides.length;
    render(true);
  };
  prev?.addEventListener('click',() => go(active-1));
  next?.addEventListener('click',() => go(active+1));
  dots.forEach((dot,index) => dot.addEventListener('click',() => go(index)));
  root.addEventListener('keydown',event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(active-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(active+1); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(slides.length-1); }
  });
  viewport.addEventListener('pointerdown',event => {
    if (event.pointerType === 'mouse') return;
    pointerStart = {x:event.clientX,y:event.clientY,id:event.pointerId};
  },{passive:true});
  viewport.addEventListener('pointerup',event => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX-pointerStart.x;
    const dy = event.clientY-pointerStart.y;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.2) go(active+(dx<0?1:-1));
    pointerStart = null;
  },{passive:true});
  viewport.addEventListener('pointercancel',() => { pointerStart=null; },{passive:true});
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => render(false));
    });
    observer.observe(viewport);
  } else {
    window.addEventListener('resize',() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => render(false));
    },{passive:true});
  }
  render(false);
}
