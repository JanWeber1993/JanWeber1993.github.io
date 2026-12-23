'use strict';
{
const $ = s => document.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const en = document.documentElement.lang === 'en', tr = (de, eng) => en ? eng : de;
const auto = document.documentElement.dataset.fassung === 'auto';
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
const chips = $$('button:not(.off)', picks);
// Frage und Kernergebnis der Karte stehen auch über dem geöffneten Projekt
cards.forEach(p => {
  const line = document.createElement('p'), key = document.createElement('b');
  line.className = 'gist';
  key.textContent = p.card.querySelector('.key').textContent;
  line.append(p.card.querySelector('.lead p:not(.kind,.key)').textContent.trim().match(/^.*?[.?](?=\s|$)/s)[0] + ' ', key);
  p.panel.querySelector('.body').prepend(line);
});
let now = null;
const tongue = $('.lang a');
const soft = 'cubic-bezier(.3,.7,.1,1)';
function state(p) {
  cards.forEach((c, i) => {
    const on = c === p;
    want.set(c.panel, on);
    c.card.classList.toggle('on', on);
    c.btn.setAttribute('aria-expanded', String(on));
    c.btn.textContent = on ? tr('Schließen', 'Close') : c.btn.dataset.open;
    chips[i].setAttribute('aria-pressed', String(on));
  });
  stage.classList.toggle('open', !!p);
  tongue.hash = p ? p.card.id : '';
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
// Die Adresse zeigt das offene Projekt, damit sich der Link weitergeben lässt. Zurück schließt es wieder.
const pick = p => {
  const open = now !== p;
  turn(p);
  if (open) history.pushState(null, '', '#' + p.card.id); else history.replaceState(null, '', '#projekte');
};
const turn = p => {
  if (!wide.matches) return unfold(p, now !== p);
  const next = now === p ? null : p, last = now;
  swap(next);
  (next ? chips[cards.indexOf(next)] : last.btn).focus({preventScroll: true});
};
cards.forEach((p, i) => {
  p.btn.addEventListener('click', () => pick(p));
  chips[i].addEventListener('click', () => { if (now !== p) pick(p); });
  p.panel.querySelector('.shut button').addEventListener('click', () => { pick(p); p.card.scrollIntoView({behavior: still ? 'instant' : 'smooth'}); p.btn.focus({preventScroll: true}); });
});
picks.querySelector('.off').addEventListener('click', () => pick(now));
stage.addEventListener('keydown', e => { if (e.key === 'Escape' && now && wide.matches) pick(now); });

// Links auf ein Projekt klappen es gleich auf
const jump = hash => { const p = cards.find(c => '#' + c.card.id === hash); if (p && now !== p) turn(p); return !!p; };
addEventListener('popstate', () => { if (!jump(location.hash) && now && ['', '#top', '#projekte'].includes(location.hash)) turn(now); });
$$('a[href^="#projekt-"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (now && '#' + now.card.id === a.hash) (wide.matches ? stage : now.card).scrollIntoView({behavior: still ? 'instant' : 'smooth'}); else pick(cards.find(c => '#' + c.card.id === a.hash)); }));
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
  [...(auto ? ['“Left door, scratch below the handle. Length not measured.”', 'Scratch on the left door below the handle.'] : ['“Housing, scratch below the bore. Length not measured.”', 'Scratch on the housing below the bore.']), 'Length and repair status are missing.', 'The note does not support any conclusion about the cause or a completed repair.'],
  ['“Front gap 4.3 mm. Target 3.0 to 4.0 mm.”', 'The reading is 0.3 mm above the stated upper limit.', 'Which part and which measuring point are meant?', 'Comparing a value with a limit follows a fixed rule. The assignment to the measuring point needs checking.'],
  ['“Connector at the sensor not fully in? Check again.”', 'Connector seating at the sensor unclear. Recheck required.', 'Sensor position and result of the recheck are missing.', 'The suspicion stays recognisable as such. No defect has been confirmed yet.']
] : [
  [...(auto ? ['„Tür links, Kratzer unter dem Griff. Länge nicht gemessen.“', 'Kratzer an der linken Tür unterhalb des Griffs.'] : ['„Gehäuse, Kratzer unter der Bohrung. Länge nicht gemessen.“', 'Kratzer am Gehäuse unterhalb der Bohrung.']), 'Länge und Bearbeitungsstatus fehlen.', 'Eine Ursache oder eine abgeschlossene Reparatur lässt sich aus der Notiz nicht ableiten.'],
  ['„Fuge vorne 4,3 mm. Soll 3,0 bis 4,0 mm.“', 'Die Messung liegt 0,3 mm über der angegebenen Obergrenze.', 'Welches Bauteil und welcher Messpunkt sind gemeint?', 'Der Grenzwertvergleich folgt einer festen Regel. Die Zuordnung zum Messpunkt muss geprüft werden.'],
  ['„Stecker am Sensor nicht ganz drin? Noch mal prüfen.“', 'Sitz der Steckverbindung am Sensor unklar. Nachprüfung erforderlich.', 'Sensorposition und Ergebnis der Nachprüfung fehlen.', 'Der Verdacht bleibt als solcher erkennbar. Ein Fehler ist noch nicht bestätigt.']
];
const pics = $$('#pics img');
const note = i => { pics.forEach((p, k) => p.classList.toggle('on', k === i)); $('#src').textContent = notes[i][0]; $('#draft').innerHTML = tr(['Entwurf', 'Offene Angaben', 'Fachliche Prüfung'], ['Draft', 'Missing details', 'Expert review']).map((h, k) => `<div${k === 1 ? ' class="miss"' : ''}><b>${h}</b><p>${notes[i][k + 1]}</p></div>`).join(''); };
choice('#cases', tr(['Oberfläche', 'Spaltmaß', 'Steckverbindung'], ['Surface', auto ? 'Panel gap' : 'Gap', 'Connector']), 0, note); note(0);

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

// Projekt 3: Arbeitsproben aus dem Technikerprojekt
const views = $$('#views button'), panes = $$('.view');
views.forEach((b, i) => b.addEventListener('click', () => { press(views, b); panes.forEach((p, k) => { p.hidden = k !== i; }); }));
// rows: Name, Beginn, Länge, blau, Wert; span: Länge der Achse
const bars = (el, rows, span) => {
  if (!el.children.length) el.innerHTML = rows.map(() => '<li><span></span><div><i></i></div><b></b></li>').join('');
  rows.forEach(([name, from, len, hot, val], i) => {
    const li = el.children[i], bar = li.querySelector('i');
    li.classList.toggle('crit', hot); li.querySelector('span').textContent = name; li.querySelector('b').textContent = val;
    bar.style.left = 100 * from / span + '%'; bar.style.width = 100 * len / span + '%';
  });
};
// Vorgabezeiten in Minuten aus der REFA-Zeitaufnahme
const crew = $('#crew'), work = [.5029, .4026, 2.1629, .6348, .4236];
const jobs = tr(['1 Heizelement', '2 Schalter, Fühler', '3 Deckel, Anschlüsse', '4 Kabel, Funktionstest', '5 Verpackung'], ['1 Heating element', '2 Switch, sensor', '3 Lid, connections', '4 Cable, function test', '5 Packaging']);
function team() {
  const n = +crew.value, each = work.map((m, i) => i === 2 ? m / n : m), slow = Math.max(...each);
  bars($('#steps'), jobs.map((j, i) => [j, 0, each[i], each[i] === slow, num(each[i], 2) + ' min']), 2.2);
  $('#rate-h').textContent = Math.round(60 / slow);
  crew.setAttribute('aria-valuetext', n + (n === 1 ? tr(' Person', ' person') : tr(' Personen', ' people')));
  $('#crew-say').textContent = n === 1 ? tr('Alle anderen warten auf Arbeitsplatz 3.', 'Everyone else waits for station 3.') : n < 4 ? tr(`Mit ${n} Personen bleibt Arbeitsplatz 3 der Engpass.`, `With ${n} people, station 3 is still the bottleneck.`) : n === 4 ? tr('So haben wir geplant. Der Engpass liegt jetzt bei Arbeitsplatz 4.', 'This was our plan. The bottleneck is now station 4.') : tr('Die fünfte Person bringt nichts, Arbeitsplatz 4 gibt den Takt vor.', 'A fifth person adds nothing, station 4 sets the pace.');
}
crew.addEventListener('input', team); team();
const days = $('#days');
function plan() {
  const n = +days.value, box = n + 1, load = Math.max(20, box), end = load + 38, d = v => v + (v === 1 ? tr(' Tag', ' day') : tr(' Tage', ' days'));
  bars($('#gantt'), tr(['Bauteile beschaffen', 'Anlage verpacken', 'Container beschaffen', 'Container beladen', 'Seetransport', 'Umrüsten, Probebetrieb', 'Montage'], ['Procure parts', 'Pack equipment', 'Procure container', 'Load container', 'Sea transport', 'Refit and trial run', 'Installation'])
    .map((name, i) => { const [s, l, c] = [[0, 15, box <= 20], [15, 5, box <= 20], [0, box, box >= 20], [load, 2, true], [load + 2, 21, true], [load + 23, 8, true], [load + 31, 7, true]][i]; return [name, s, l, c, d(l)]; }), 64);
  days.setAttribute('aria-valuetext', d(n));
  $('#total').textContent = end;
  $('#path').textContent = d(n) + tr(' Lieferzeit. ', ' delivery time. ') + (box < 20 ? tr(`Der Container hat noch ${d(20 - box)} Puffer.`, `The container still has ${d(20 - box)} of slack.`) : box === 20 ? tr('Kein Puffer mehr, beide Wege sind kritisch.', 'No slack left, both paths are critical.') : tr(`Der Container verschiebt den Endtermin um ${d(box - 20)}.`, `The container delays completion by ${d(box - 20)}.`));
}
days.addEventListener('input', plan); plan();
// Projekt 4: 500 simulierte Prüfungen, dieselben Werte wie in pruefdaten.zip (Startwert 127)
{
  let seed = 127;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const checks = Array.from({length: 500}, (_, i) => {
    const line = i % 2, phase = i < 250 ? 0 : 1;
    const gap = +(3.5 + (line && !phase ? .36 : 0) + .16 * Math.sqrt(-2 * Math.log(rand())) * Math.cos(6.283185 * rand())).toFixed(2), r = rand();
    return {i, line, phase, gap, type: gap < 3 || gap > 4 ? 1 : r < .055 ? 0 : r < .08 ? 2 : r < .096 ? 3 : r < .1 ? 4 : -1};
  });
  const types = tr(['Oberfläche', 'Spaltmaß', 'Stecker', 'Montage', 'Sonstige'], ['Surface', 'Gap', 'Connector', 'Assembly', 'Other']);
  const dots = $('#dots'), boxes = [$('#dots-box'), $('#pareto-box')];
  let line = 2, phase = 1;
  const hit = c => (!line || c.line === line - 1) && (!phase || c.phase === phase - 1);
  const show = () => {
    const x = checks.filter(hit), n = x.length, bad = x.filter(c => c.type >= 0).length;
    const mean = x.reduce((s, c) => s + c.gap, 0) / n, sd = Math.sqrt(x.reduce((s, c) => s + (c.gap - mean) ** 2, 0) / (n - 1));
    $('#fpy').textContent = num(100 - 100 * bad / n, 1) + pc;
    $('#fpy-say').textContent = tr(`${n - bad} von ${n} Teilen. Mittelwert ${num(mean, 2)} mm, Ppk ${num(Math.min(4 - mean, mean - 3) / (3 * sd), 2)}`, `${n - bad} of ${n} parts. Mean ${num(mean, 2)} mm, Ppk ${num(Math.min(4 - mean, mean - 3) / (3 * sd), 2)}`);
    const list = types.map((name, k) => [name, x.filter(c => c.type === k).length]).sort((a, b) => b[1] - a[1]);
    let sum = 0;
    bars($('#pareto'), list.map(([name, k], i) => [name, 0, k, !i, `${k} (${Math.round(100 * (sum += k) / bad)}${pc})`]), list[0][1]);
    if (!dots.clientWidth) return;
    const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, W = dots.clientWidth / k, L = 34, X = i => L + 8 + i * (W - L - 16) / 499, Y = v => 262 - (v - 2.9) * 165;
    dots.setAttribute('viewBox', `0 0 ${W} 300`);
    dots.innerHTML = `<text x="0" y="14">${tr('Spaltmaß in mm', 'Gap in mm')}</text><rect x="${L}" y="${Y(4)}" width="${W - L}" height="${Y(3) - Y(4)}" fill="var(--soft)"/>` +
      [3, 3.5, 4].map(v => `<path d="M${L} ${Y(v)}H${W}" stroke="var(--${v === 3.5 ? 'rule' : 'steel'})"/><text x="0" y="${Y(v) + 5}">${num(v, 1)}</text>`).join('') +
      `<path d="M${X(249.5)} 24V270" stroke="var(--mut)" stroke-dasharray="4 5"/>` + [1, 2].map(p => `<text x="${X(p === 1 ? 125 : 375)}" y="292" text-anchor="middle">${tr('Zeitraum', 'Period')} ${p}</text>`).join('') +
      [...checks].sort((a, b) => hit(a) - hit(b)).map(c => { const on = hit(c), out = c.type === 1; return `<circle cx="${X(c.i).toFixed(1)}" cy="${Y(c.gap).toFixed(1)}" r="${on ? out ? 4.5 : 3.5 : 2.5}" fill="var(--${on ? out ? 'red' : 'blue' : 'rule'})"/>`; }).join('');
  };
  choice('#line', tr(['Beide', 'Linie A', 'Linie B'], ['Both', 'Line A', 'Line B']), line, i => { line = i; show(); });
  choice('#phase', tr(['Beide', '1', '2'], ['Both', '1', '2']), phase, i => { phase = i; show(); });
  choice('#chart', tr(['Messwerte', 'Fehlerarten'], ['Readings', 'Defect types']), 0, i => { boxes.forEach((b, k) => { b.hidden = k !== i; }); show(); });
  show(); new ResizeObserver(show).observe(dots);
}

// Zeichnung des Ausgleichsstücks, Maße in mm, y zeigt nach oben
{
  const Y = y => 74 - y, L = (x1, y1, x2, y2) => `M${x1} ${Y(y1)}L${x2} ${Y(y2)}`, tip = (x, y, a) => `<path class="tip" transform="translate(${x} ${Y(y)}) rotate(${a})" d="M0 0L-3.4 .75V-.75Z"/>`;
  const across = (x, y, from) => `<path d="${L(0, y, x, y)}${L(x, from, x, y + (y > 40 ? 1.5 : -1.5))}"/>${tip(0, y, 180)}${tip(x, y, 0)}<text x="${x / 2}" y="${Y(y + 1.2)}">${x}</text>`;
  const up = (y, x, from) => `<path d="${L(x, 0, x, y)}${L(from, y, x + 1.5, y)}"/>${tip(x, 0, 90)}${tip(x, y, -90)}<text transform="translate(${x - 1.2} ${Y(y / 2)}) rotate(-90)">${y}</text>`;
  $('#cad').setAttribute('viewBox', '-4 -57 170 160');
  $('#cad').innerHTML = `<path class="part" fill-rule="evenodd" d="M0 74H110V23H99L88 33A4 4 0 0 1 84 37H83A9 9 0 0 1 65 37V33.6L41 0H0ZM42 55H93A4 4 0 0 1 93 63H42A4 4 0 0 1 42 55Z"/><g>` +
    `<path d="${L(0, 74, 0, 124.5)}${L(0, 0, 0, -26.5)}${L(110, 0, 162, 0)}"/>` +
    [[41, 83, 74], [65, 91, 40.4], [83, 99, 37], [84, 107, 37], [88, 115, 41], [99, 123, 51]].map(a => across(...a)).join('') + [[42, -9, 15], [93, -17, 15], [110, -25, 0]].map(a => across(...a)).join('') +
    [[15, 120, 93], [37, 130, 84], [41, 140, 88], [51, 150, 110], [74, 160, 41]].map(a => up(...a)).join('') +
    `<path d="${L(30, 11, 30, 19)}${L(28.5, 19, 42, 19)}${L(28.5, 11, 42, 11)}"/>${tip(30, 11, 90)}${tip(30, 19, -90)}<text transform="translate(28.8 ${Y(15)}) rotate(-90)">8</text>` +
    `<path d="${L(57, 22, 67.3, 31)}${L(98, 27, 86.83, 38.17)}"/>${tip(67.3, 31, -41)}${tip(86.83, 38.17, -135)}<text x="55" y="${Y(23.5)}">R9</text><text x="101" y="${Y(24)}">R4</text><text x="18" y="${Y(44)}">t = 4</text></g>`;
}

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
const form = $('#form'), mail = $('#f-mail'), err = $('#f-err'), sent = $('#sent'), send = $('#form [type=submit]');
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
  if (data.botcheck) { report(false); return; }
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
