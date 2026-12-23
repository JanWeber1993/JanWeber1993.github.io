'use strict';
{
const $ = s => document.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const en = document.documentElement.lang === 'en', tr = (de, eng) => en ? eng : de;
const num = (v, n) => en ? v.toFixed(n) : v.toFixed(n).replace('.', ','), pc = en ? '%' : ' %';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

// Menü
const menu = $('#menu'), burger = $('#burger');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
const links = $$('nav a').map(a => [a, $(a.hash)]);
const spy = () => {
  const hit = links.filter(([, s]) => s.getBoundingClientRect().top < innerHeight * .4).pop();
  links.forEach(([a]) => a.classList.toggle('on', a === hit?.[0]));
};
addEventListener('scroll', spy, {passive: true}); spy();

// Weiches Aufklappen, läuft bei schnellem Klicken von der aktuellen Höhe weiter
const want = new Map();
function slide(el, open, isOpen, show) {
  want.set(el, open);
  if (still) { show(open); return; }
  const body = el.querySelector('.body'), now = isOpen ? body.getBoundingClientRect().height : 0;
  body.getAnimations().forEach(a => a.cancel());
  show(true);
  const full = body.scrollHeight;
  const run = body.animate([{height: now + 'px', opacity: now / full}, {height: (open ? full : 0) + 'px', opacity: open ? 1 : 0}], {duration: 420, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards'});
  run.onfinish = () => { show(open); run.cancel(); };
}
function fold(d, open) {
  if ((want.get(d) ?? d.open) === open) return;
  d.classList.toggle('up', open);
  slide(d, open, d.open, v => { d.open = v; });
}

// Projekte: Am PC wird die Karte an Ort und Stelle zum Projekt, am Handy klappt der Bereich darunter auf
const stage = $('#projekte'), wide = matchMedia('(min-width:1001px)');
const cards = $$('.card').map(c => ({card: c, btn: c.querySelector('.try'), panel: $('#' + c.querySelector('.try').getAttribute('aria-controls'))}));
const picks = document.createElement('div');
picks.className = 'picks';
picks.innerHTML = cards.map(p => `<button type="button" aria-controls="${p.panel.id}">${p.card.querySelector('h3').textContent.replace(/\u00ad/g, '')}</button>`).join('') + `<button type="button" class="off">${tr('Schließen', 'Close')}</button>`;
stage.querySelector('.cards').before(picks);
const tabs3 = $$('button:not(.off)', picks);
// Frage und Kernergebnis der Karte stehen auch über dem geöffneten Projekt
cards.forEach(p => {
  const line = document.createElement('p'), key = document.createElement('b');
  line.className = 'gist';
  key.textContent = p.card.querySelector('.key').textContent;
  line.append(p.card.querySelector('.lead p:not(.kind,.key)').textContent.trim().match(/^.*?[.?](?=\s|$)/s)[0] + ' ', key);
  p.panel.querySelector('.body').prepend(line);
});
let now = null;
const soft = 'cubic-bezier(.3,.7,.1,1)';
function state(p) {
  cards.forEach((c, i) => {
    const on = c === p;
    want.set(c.panel, on);
    c.card.classList.toggle('on', on);
    c.btn.setAttribute('aria-expanded', String(on));
    c.btn.textContent = on ? tr('Schließen', 'Close') : c.btn.dataset.open;
    tabs3[i].setAttribute('aria-pressed', String(on));
  });
  stage.classList.toggle('open', !!p);
  now = p;
}
// Abbild der bisherigen Ansicht, das über der neuen ausblendet
function ghost(el) {
  const g = el.cloneNode(true), r = el.getBoundingClientRect();
  g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  g.inert = true; g.classList.add('ghost');
  return {g, r, put() {
    const s = stage.getBoundingClientRect();
    Object.assign(g.style, {left: r.left - s.left + 'px', top: r.top - s.top + 'px', width: r.width + 'px', height: r.height + 'px'});
    stage.append(g);
    return g;
  }};
}
const vanish = (g, frames, o) => { const a = g.animate(frames, {fill: 'forwards', ...o}); a.onfinish = a.oncancel = () => g.remove(); };
const inset = (box, r) => `inset(${r.top - box.top}px ${box.right - r.right}px ${box.bottom - r.bottom}px ${r.left - box.left}px round 6px)`;
function swap(p) {
  const from = now, quiet = still, parts = [], h0 = stage.offsetHeight;
  $$('.ghost', stage).forEach(g => g.remove());
  stage.getAnimations({subtree: true}).forEach(a => a.cancel());
  const old = from ? ghost(from.panel) : ghost((p || cards[0]).card);
  if (!quiet) {
    if (!from) parts.push(ghost(stage.querySelector('h2')), ...cards.filter(c => c !== p).map(c => ghost(c.card)));
    else if (!p) parts.push(ghost(picks));
  }
  cards.forEach(c => { c.panel.hidden = c !== p; });
  state(p);
  scrollBy({top: stage.getBoundingClientRect().top - $('header').offsetHeight, behavior: 'instant'});
  if (quiet) return;
  parts.forEach(x => { const g = x.put(); g.classList.add('back'); vanish(g, [{opacity: 1}, {opacity: 0}], {duration: 180, easing: 'ease-out'}); });
  const h1 = stage.offsetHeight;
  if (Math.abs(h1 - h0) > 2) stage.animate([{height: h0 + 'px'}, {height: h1 + 'px'}], {duration: 480, easing: soft});
  if (p && !from) {
    // Karte wächst zum Projekt
    const box = p.panel.getBoundingClientRect();
    p.panel.animate([{clipPath: inset(box, old.r)}, {clipPath: 'inset(0px 0px 0px 0px round 6px)'}], {duration: 480, easing: soft});
    p.panel.querySelector('.body').animate([{opacity: 0}, {opacity: 1}], {duration: 300, delay: 180, easing: 'ease-out', fill: 'backwards'});
    vanish(old.put(), [{opacity: 1}, {opacity: 0}], {duration: 180, easing: 'ease-out'});
    picks.animate([{opacity: 0}, {opacity: 1}], {duration: 300, delay: 120, easing: 'ease-out', fill: 'backwards'});
  } else if (p) {
    // Wechsel zwischen zwei Projekten
    const d = cards.indexOf(p) > cards.indexOf(from) ? 1 : -1;
    vanish(old.put(), [{opacity: 1}, {opacity: 0}], {duration: 130, easing: 'ease-out'});
    p.panel.querySelector('.body').animate([{opacity: 0, transform: `translateX(${d * 36}px)`}, {opacity: 1, transform: 'none'}], {duration: 380, delay: 110, easing: soft, fill: 'backwards'});
  } else {
    // Projekt zieht sich in seine Karte zurück
    const to = from.card.getBoundingClientRect(), g = old.put(), full = g.getBoundingClientRect();
    g.style.height = Math.max(full.height, to.bottom - full.top) + 'px';
    const box = g.getBoundingClientRect();
    g.querySelector('.body').animate([{opacity: 1}, {opacity: 0}], {duration: 130, easing: 'ease-out', fill: 'forwards'});
    g.animate([{clipPath: inset(box, full)}, {clipPath: inset(box, to)}], {duration: 400, easing: soft, fill: 'forwards'});
    vanish(g, [{opacity: 1}, {opacity: 0}], {duration: 200, delay: 150, easing: 'ease-in-out'});
    [stage.querySelector('h2'), ...cards.filter(c => c !== from).map(c => c.card)].forEach(e => e.animate([{opacity: 0}, {opacity: 1}], {duration: 320, delay: 160, easing: 'ease-out', fill: 'backwards'}));
  }
}
function unfold(p, open) {
  const before = p.card.getBoundingClientRect().top, prev = now;
  if (open && prev) { prev.panel.querySelector('.body').getAnimations().forEach(a => a.cancel()); prev.panel.hidden = true; }
  const shown = !p.panel.hidden;
  state(open ? p : null);
  scrollBy({top: p.card.getBoundingClientRect().top - before, behavior: 'instant'});
  slide(p.panel, open, shown, v => { p.panel.hidden = !v; });
  if (open) scrollTo({top: scrollY + p.panel.getBoundingClientRect().top - Math.min(260, innerHeight * .3), behavior: still ? 'instant' : 'smooth'});
}
const pick = p => {
  if (!wide.matches) return unfold(p, now !== p);
  const next = now === p ? null : p, last = now;
  swap(next);
  (next ? tabs3[cards.indexOf(next)] : last.btn).focus({preventScroll: true});
};
cards.forEach((p, i) => {
  p.btn.addEventListener('click', () => pick(p));
  tabs3[i].addEventListener('click', () => { if (now !== p) pick(p); });
  p.panel.querySelector('.shut button').addEventListener('click', () => { pick(p); p.card.scrollIntoView({behavior: still ? 'instant' : 'smooth'}); p.btn.focus({preventScroll: true}); });
});
picks.querySelector('.off').addEventListener('click', () => pick(now));
stage.addEventListener('keydown', e => { if (e.key === 'Escape' && now && wide.matches) pick(now); });

// Links auf ein Projekt klappen es gleich auf
const jump = hash => { const p = cards.find(c => '#' + c.card.id === hash); if (p && now !== p) pick(p); return !!p; };
$$('a[href^="#projekt-"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (now && '#' + now.card.id === a.hash) (wide.matches ? stage : now.card).scrollIntoView({behavior: still ? 'instant' : 'smooth'}); else jump(a.hash); }));
if (location.hash.startsWith('#projekt-')) {
  // Der Browser soll nicht selbst zur Karte scrollen, während sich das Projekt öffnet
  const hash = location.hash, plain = location.pathname + location.search;
  history.replaceState(null, '', plain);
  addEventListener('load', () => document.fonts.ready.then(() => requestAnimationFrame(() => { jump(hash); history.replaceState(null, '', plain + hash); })));
}

// Werdegang
const time = $('#time-line');
const rows = $$('.row'), all = $('#all');
const mark = r => { time.style.setProperty('--a', (r?.dataset.l || 0) + '%'); time.style.setProperty('--l', (r?.dataset.w || 0) + '%'); };
rows.forEach(r => { r.addEventListener('mouseenter', () => mark(r)); r.addEventListener('mouseleave', () => mark(null)); });
const allOpen = () => rows.every(r => want.get(r) ?? r.open);
const label = () => { all.textContent = allOpen() ? tr('Alle zuklappen', 'Collapse all') : tr('Alle aufklappen', 'Expand all'); };
all.addEventListener('click', () => { const o = !allOpen(); rows.forEach(r => fold(r, o)); label(); });
$$('details').forEach(d => d.querySelector('summary').addEventListener('click', e => { e.preventDefault(); fold(d, !(want.get(d) ?? d.open)); label(); }));

// Auswahlknöpfe
function choice(box, names, start, cb) {
  const el = $(box);
  el.innerHTML = names.map(n => `<button type="button">${n}</button>`).join('');
  const b = $$('button', el), set = i => { press(b, b[i]); cb(i); };
  b.forEach((x, i) => x.addEventListener('click', () => set(i)));
  press(b, b[start]);
  return set;
}

// Projekt 1: Prüfnotiz
const notes = en ? [
  ['“Left door, scratch below the handle. Length not measured.”', 'Scratch on the left door below the handle.', 'Length and repair status are missing.', 'The note does not support any conclusion about the cause or a completed repair.'],
  ['“Front gap 4.3 mm. Target 3.0 to 4.0 mm.”', 'The reading is 0.3 mm above the stated upper limit.', 'Which part and which measuring point are meant?', 'Comparing a value with a limit follows a fixed rule. The assignment to the measuring point needs checking.'],
  ['“Connector at the sensor not fully in? Check again.”', 'Connector seating at the sensor unclear. Recheck required.', 'Sensor position and result of the recheck are missing.', 'The suspicion stays recognisable as such. No defect has been confirmed yet.']
] : [
  ['„Tür links, Kratzer unter dem Griff. Länge nicht gemessen.“', 'Kratzer an der linken Tür unterhalb des Griffs.', 'Länge und Bearbeitungsstatus fehlen.', 'Eine Ursache oder eine abgeschlossene Reparatur lässt sich aus der Notiz nicht ableiten.'],
  ['„Fuge vorne 4,3 mm. Soll 3,0 bis 4,0 mm.“', 'Die Messung liegt 0,3 mm über der angegebenen Obergrenze.', 'Welches Bauteil und welcher Messpunkt sind gemeint?', 'Der Grenzwertvergleich folgt einer festen Regel. Die Zuordnung zum Messpunkt muss geprüft werden.'],
  ['„Stecker am Sensor nicht ganz drin? Noch mal prüfen.“', 'Sitz der Steckverbindung am Sensor unklar. Nachprüfung erforderlich.', 'Sensorposition und Ergebnis der Nachprüfung fehlen.', 'Der Verdacht bleibt als solcher erkennbar. Ein Fehler ist noch nicht bestätigt.']
];
const pics = $$('#pics img');
const note = i => { pics.forEach((p, k) => p.classList.toggle('on', k === i)); $('#src').textContent = notes[i][0]; $('#draft').innerHTML = tr(['Entwurf', 'Offene Angaben', 'Fachliche Prüfung'], ['Draft', 'Missing details', 'Expert review']).map((h, k) => `<div${k === 1 ? ' class="miss"' : ''}><b>${h}</b><p>${notes[i][k + 1]}</p></div>`).join(''); };
choice('#cases', tr(['Oberfläche', 'Spaltmaß', 'Steckverbindung'], ['Surface', 'Panel gap', 'Connector']), 0, note); note(0);

// Projekt 2: Mittelwerte und Konfidenzintervalle aus dem Projektbericht (Tabellen 3 und 4)
const thru = [[16.64, 16.60, 16.62], [16.06, 16.11, 16.06], [15.55, 15.59, 15.53]];
const ci = [[.04, .07, .06], [.08, .08, .07], [.09, .10, .12]];
const fpy = [[99.21, 99.08, 99.01], [96.93, 97.21, 96.75], [94.84, 95.38, 95.07]];
let q = 0, t = 1;
const plot = $('#plot');
function draw() {
  if (!plot.clientWidth) return;
  const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W = plot.clientWidth / k, H = 300, L = 30, slim = W < 460, R = W - (slim ? 44 : 118), X = i => L + 26 + i * (R - L - 52) / 2, Y = v => 252 - (v - 15) * 104;
  plot.setAttribute('viewBox', `0 0 ${W} ${H}`);
  plot.innerHTML = `<text x="0" y="14">${tr('Stück pro Stunde', 'Units per hour')}</text>` + (slim ? `<text x="${W}" y="14" text-anchor="end">${tr('Nacharbeit', 'Rework')}</text>` : '') + `<text x="${(L + R) / 2}" y="298" text-anchor="middle">${tr('Reaktionszeit', 'Response time')}</text>` + [15, 16, 17].map(v => `<path d="M${L} ${Y(v)}H${R}" stroke="var(--rule)"/><text x="0" y="${Y(v) + 5}">${v}</text>`).join('') +
    ['20 s', '60 s', '180 s'].map((s, i) => `<text x="${X(i)}" y="276" text-anchor="middle">${s}</text>`).join('') +
    thru.map((r, a) => { const c = a === q ? 'var(--blue)' : 'var(--mut)';
      return `<path d="M${r.map((v, b) => X(b) + ' ' + Y(v)).join('L')}" fill="none" stroke="${c}" stroke-width="${a === q ? 4 : 2}"/><text class="lab" x="${R + 8}" y="${Y(r[2]) + 5}">${[1, 3, 5][a]}${pc}${slim ? '' : tr(' Nacharbeit', ' rework')}</text>` +
        r.map((v, b) => { const on = a === q && b === t; return `<g class="hit" data-a="${a}" data-b="${b}"><path d="M${X(b)} ${Y(v - ci[a][b])}V${Y(v + ci[a][b])}" stroke="${c}" stroke-width="2"/><circle cx="${X(b)}" cy="${Y(v)}" r="22" fill="transparent"/><circle cx="${X(b)}" cy="${Y(v)}" r="${on ? 10 : 5}" fill="${c}" stroke="var(--card)" stroke-width="${on ? 3 : 0}"/></g>`; }).join(''); }).join('');
  const d = Math.round(100 * (thru[q][t] - 16.11)) / 100;
  $('#thru').textContent = num(thru[q][t], 2);
  $('#diff').textContent = (q === 1 && t === 1 ? tr('Vergleichsszenario', 'Reference scenario') : `${d > 0 ? '+' : '−'}${num(Math.abs(d), 2)} ${tr('gegenüber 3 % und 60 s', 'compared with 3% and 60 s')}`) + `, FPY ${num(fpy[q][t], 2)}${pc}`;
}
const setQ = choice('#rate', [1, 3, 5].map(v => v + pc), q, i => { q = i; draw(); });
const setT = choice('#time', ['20 s', '60 s', '180 s'], t, i => { t = i; draw(); });
plot.addEventListener('click', e => { const g = e.target.closest('.hit'); if (g) { const b = +g.dataset.b; setQ(+g.dataset.a); setT(b); } });
const plotSize = new ResizeObserver(draw); plotSize.observe(plot);

// Projekt 3: Netzplan
const days = $('#days');
$('#gantt').innerHTML = tr(['Ablauf', 'Zeichnung', 'Material', 'Layoutprüfung'], ['Process', 'Drawing', 'Materials', 'Layout review']).map(n => `<li>${n}<div><i></i></div></li>`).join('');
function plan() {
  const n = +days.value, both = Math.max(n, 4);
  [[0, 2, 1], [2, n, n >= 4], [2, 4, n <= 4], [2 + both, 1, 1]].forEach(([s, d, c], i) => {
    const el = $$('#gantt li')[i], bar = el.querySelector('i');
    el.classList.toggle('crit', !!c); bar.style.setProperty('--s', s); bar.style.setProperty('--d', d); bar.innerHTML = d === 1 ? '1' : d + tr('<em> Tage</em>', '<em> days</em>');
  });
  days.setAttribute('aria-valuetext', n + (n === 1 ? tr(' Tag', ' day') : tr(' Tage', ' days')));
  $('#total').textContent = both + 3;
  $('#path').textContent = n === 4 ? tr('Beide parallelen Vorgänge sind kritisch.', 'Both parallel tasks are critical.') : n > 4 ? tr('Die Zeichnung bestimmt den Beginn der Layoutprüfung.', 'The drawing determines when the layout review can start.') : tr('Die Materialplanung braucht vier Tage. Eine schnellere Zeichnung verkürzt hier nichts.', 'Materials planning takes four days. A faster drawing does not shorten this schedule.');
}
days.addEventListener('input', plan); plan();

// Berufspraxis: Spaltmaß
const mm = $('#mm');
function gauge() {
  const v = Math.round(mm.value * 10) / 10, g = v * 22, l = 400 - g / 2, r = 400 + g / 2, ok = v >= 3 && v <= 4, S = 22;
  $('#pl').setAttribute('transform', `translate(${l - 400})`); $('#pr').setAttribute('transform', `translate(${r - 400})`);
  $$('#laser path').forEach(p => p.setAttribute('d', `M0 236H${l - 7}Q${l} 236 ${l + 2} 254L${l + 7} 296M${r - 7} 296L${r - 2} 254Q${r} 236 ${r + 7} 236H800`));
  $('#dim').innerHTML = `<path d="M${l} 40V120M${r} 40V120M${l - 70} 70H${l}M${r} 70H${r + 70}"/><path d="M${l} 70l-13 -6v12zM${r} 70l13 -6v12z" fill="#8dbbff"/><text x="${r + 80}" y="80" fill="#fff" stroke="none" font-size="30" font-weight="680">${num(v, 1)} mm</text>` +
    [3, 4].map(m => `<path stroke-dasharray="5 6" d="M${400 - m * S / 2} 330V385M${400 + m * S / 2} 330V385"/>`).join('') + '<text class="tol" x="462" y="368" fill="#cfe2ff" stroke="none" font-size="21">' + tr('Toleranz 3,0 bis 4,0 mm', 'Tolerance 3.0 to 4.0 mm') + '</text>';
  $('#val').textContent = num(v, 1) + ' mm'; mm.setAttribute('aria-valuetext', num(v, 1) + ' mm');
  const o = $('#verdict'); o.classList.toggle('bad', !ok);
  o.innerHTML = ok ? tr('<b>i. O., innerhalb der Toleranz</b>Zulässig sind 3,0 bis 4,0 mm einschließlich der Grenzwerte.', '<b>OK, within tolerance</b>3.0 to 4.0 mm is allowed, limits included.') : tr('<b>n. i. O., außerhalb der Toleranz</b>Abweichung dokumentieren.', '<b>Not OK, outside tolerance</b>Record the deviation.');
}
mm.addEventListener('input', gauge); gauge();
const tabs = $$('#tabs button');
tabs.forEach((b, i) => b.addEventListener('click', () => { press(tabs, b); $('#gap').hidden = i === 1; $('#surf').hidden = i === 0; }));

// Berufspraxis: Oberfläche im Prüflicht
const lamp = $('#lamp'), scene = $('#scene'), lit = $('.lit');
const shine = () => lit.style.setProperty('--x', lamp.value + '%');
lamp.addEventListener('input', shine); shine();
scene.addEventListener('pointermove', e => { const b = scene.getBoundingClientRect(); lamp.value = 100 * (e.clientX - b.left) / b.width; shine(); });
const ans = $$('.ans button');
ans.forEach((b, i) => b.addEventListener('click', () => { press(ans, b); $('#fb').textContent = i ? tr('Der Kratzer ist sichtbar. Ein Werkzeug als Ursache wäre eine unbestätigte Annahme.', 'The scratch is visible. A tool as the cause would be an unconfirmed assumption.') : tr('Richtig. Art und Ort sind nachvollziehbar, die Ursache bleibt offen.', 'Correct. Type and location are clear, the cause remains open.'); }));

// Kontakt
$('#copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('janweber1993@yahoo.de'); b.textContent = tr('Kopiert', 'Copied'); } catch { b.textContent = tr('Bitte von Hand kopieren', 'Please copy by hand'); }
  setTimeout(() => { b.textContent = tr('Kopieren', 'Copy'); }, 2500);
});
// Kontaktformular: sendet über Web3Forms an Jans Postfach. Vorher prüft der Browser die Absenderadresse, ohne externe Abfrage.
const form = $('#form'), mail = $('#f-mail'), err = $('#f-err'), sent = $('#sent'), send = $('#form [type=submit]'), opened = Date.now();
const disposable = 'mailinator.com guerrillamail.com guerrillamail.de guerrillamail.net sharklasers.com grr.la 10minutemail.com 10minutemail.net 10minemail.com temp-mail.org temp-mail.io tempmail.com tempmail.net tempmail.de tempmailo.com yopmail.com yopmail.fr yopmail.net trashmail.com trashmail.de trashmail.net trash-mail.com wegwerfmail.de wegwerfmail.net wegwerfemail.de einrot.com spambog.com spambog.de muellmail.com byom.de mytemp.email maildrop.cc getnada.com nada.email dispostable.com throwawaymail.com mohmal.com emailondeck.com fakeinbox.com mintemail.com mailnesia.com tempr.email discard.email minuteinbox.com spam4.me mailcatch.com burnermail.io'.split(' ');
const pattern = /^[^\s@"(),:;<>[\]\\]{1,64}@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})$/i;
const problem = value => {
  const m = pattern.exec(value.trim());
  if (!m) return tr('Bitte geben Sie eine gültige E-Mail-Adresse ein.', 'Please enter a valid email address.');
  const host = m[1].toLowerCase();
  return disposable.some(d => host === d || host.endsWith('.' + d)) ? tr('Bitte nutzen Sie Ihre reguläre E-Mail-Adresse, keine Wegwerf-Adresse.', 'Please use your regular email address, not a disposable one.') : '';
};
const warn = text => { err.textContent = text; err.hidden = !text; mail.setAttribute('aria-invalid', String(!!text)); };
const report = (ok, from) => {
  sent.textContent = ok ? tr('Vielen Dank, Ihre Nachricht ist angekommen. Ich melde mich bei Ihnen unter ', 'Thank you, your message has arrived. I will get back to you at ') + from + '.'
    : tr('Die Nachricht konnte gerade nicht gesendet werden. Bitte schreiben Sie mir direkt an janweber1993@yahoo.de.', 'Your message could not be sent right now. Please email me directly at janweber1993@yahoo.de.');
  sent.classList.toggle('bad', !ok); sent.hidden = false;
};
mail.addEventListener('blur', () => { if (mail.value.trim()) warn(problem(mail.value)); });
mail.addEventListener('input', () => warn(''));
form.addEventListener('submit', async e => {
  e.preventDefault(); sent.hidden = true;
  const data = Object.fromEntries(new FormData(form)), text = send.textContent, bad = problem(data.email);
  if (data.botcheck || Date.now() - opened < 3000) { report(true, data.email); form.reset(); return; }
  if (bad) { warn(bad); mail.focus(); return; }
  send.disabled = true; send.textContent = tr('Wird gesendet …', 'Sending …');
  try {
    const reply = await fetch(form.action, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({...data, replyto: data.email, from_name: 'Portfolio Jan Weber', subject: tr('Portfolio-Kontakt', 'Portfolio contact (EN)') + ': ' + data.topic + ' – ' + data.name})});
    const result = await reply.json().catch(() => ({}));
    if (!reply.ok || result.success === false) throw new Error('form ' + reply.status);
    report(true, data.email); form.reset();
  } catch { report(false); }
  finally { send.disabled = false; send.textContent = text; }
});
}
