const root = document.documentElement;
try {
  if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark';
} catch {}

document.addEventListener('DOMContentLoaded', () => {
  const theme = document.querySelector('.theme');
  const toggle = document.querySelector('.toggle');
  const header = document.querySelector('header');
  const toc = document.querySelector('.toc details');
  const mobile = matchMedia('(max-width: 880px)');

  function labelTheme() {
    theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro');
  }
  labelTheme();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    labelTheme();
  });

  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) menu(false);
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) menu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      menu(false);
      toggle.focus();
    }
  });

  function adapt() {
    menu(false);
    if (toc) toc.open = !mobile.matches;
  }
  adapt();
  mobile.addEventListener('change', adapt);

  const links = [...document.querySelectorAll(toc ? '.toc a' : 'nav a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  if (toc) document.querySelector('nav a[href$="#lecciones"]').setAttribute('aria-current', 'location');
  function highlight() {
    const limit = header.offsetHeight + 50;
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    let index = atEnd ? links.length - 1 : -1;
    if (!atEnd) targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= limit) index = i;
    });
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  highlight();
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
});
