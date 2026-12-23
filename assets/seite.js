'use strict';
// Impressum und Datenschutz: Menü und Lichtschalter
{
const root = document.documentElement, menu = document.querySelector('#menu'), burger = document.querySelector('#burger'), knob = document.querySelector('#light');
const sys = matchMedia('(prefers-color-scheme: dark)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDay = () => root.dataset.theme ? root.dataset.theme !== 'dark' : !sys.matches;
const theme = () => knob.setAttribute('aria-checked', String(isDay()));
new MutationObserver(theme).observe(root, {attributes: true, attributeFilter: ['data-theme']});
sys.addEventListener('change', theme); theme();
knob.addEventListener('click', () => {
  const next = isDay() ? 'dark' : 'light', flip = () => { root.dataset.theme = next; theme(); };
  try { localStorage.setItem('jw.light', next); } catch {}
  if (document.startViewTransition && !still) document.startViewTransition(flip).ready.catch(() => {}); else flip();
});
burger.addEventListener('click', () => { const open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', String(open)); });
// Wer aus der Fassung unter /automotive/ kommt, bleibt beim Zurückgehen und beim Sprachwechsel dort
if (location.search === '?automotive') document.querySelectorAll('a[href]').forEach(a => {
  const to = a.getAttribute('href');
  if (/^index\.html/.test(to)) a.setAttribute('href', 'automotive/' + to);
  else if (/^(\.\.\/|en\/)?(impressum|datenschutz|legal-notice|privacy)\.html/.test(to)) a.setAttribute('href', to.replace('.html', '.html?automotive'));
});
}
