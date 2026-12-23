'use strict';
// Projekt 5: Prüfplan und FMEA für das Ausgleichsstück, Daten in pruefplan-daten.js
{
const $ = s => document.querySelector(s), en = document.documentElement.lang === 'en', tr = pair => pair[en ? 1 : 0];
const data = window.pruefplan, mm = v => en ? String(v) : String(v).replace('.', ',');
const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', String(b === on)));

const views = [...document.querySelectorAll('#qviews button')], panes = [...document.querySelectorAll('.qview')];
views.forEach((b, i) => b.addEventListener('click', () => { press(views, b); panes.forEach((p, k) => { p.hidden = k !== i; }); }));

// Prüfplan: Zeichnung mit nummerierten Merkmalen, y zeigt in den Daten nach oben
const svg = $('#marks'), gap = {...data.luecke, nr: '?'}, all = [...data.plan, gap];
svg.setAttribute('viewBox', '-3 -3 116 80');
svg.innerHTML = '<path class="part" fill-rule="evenodd" d="M0 74H110V23H99L88 33A4 4 0 0 1 84 37H83A9 9 0 0 1 65 37V33.6L41 0H0ZM42 55H93A4 4 0 0 1 93 63H42A4 4 0 0 1 42 55Z"/>' +
  all.map(m => `<g class="mark${m === gap ? ' open' : m.funktion ? ' main' : ''}" role="button" tabindex="0" aria-label="${m.nr} ${tr(m.name)}" transform="translate(${m.xy[0]} ${74 - m.xy[1]})"><circle r="5.4" fill="transparent"/><circle class="dot" r="3.7"/><text y="1.5">${m.nr}</text></g>`).join('');
const marks = [...svg.querySelectorAll('.mark')];
const limits = m => m.ebenheit ? tr(['höchstens ', 'no more than ']) + mm(m.ebenheit) + ' mm' : m.text ? tr(m.text) :
  m.soll.map(([sign, n, t]) => `${sign === 'R' ? 'R ' : ''}${mm(n)} ± ${mm(t)} mm`).join(', ');
const pick = i => {
  const m = all[i], open = m === gap;
  press(marks, marks[i]);
  const rows = open ? [[tr(['Vorgabe', 'Requirement']), tr(['fehlt', 'missing'])]] :
    [[tr(['Vorgabe', 'Requirement']), limits(m)], [tr(['Prüfmittel', 'Gauge']), tr(m.mittel)], [tr(['Umfang', 'Scope']), tr(data.umfang[m.umfang])]];
  $('#feat').innerHTML = `<h4>${open ? '' : m.nr + '. '}${tr(m.name)}</h4><div class="out">${rows.map(([h, v]) => `<div${open ? ' class="miss"' : ''}><b>${h}</b><p>${v}</p></div>`).join('')}</div><p>${tr(m.warum)}</p>`;
};
marks.forEach((g, i) => {
  g.addEventListener('click', () => pick(i));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
});
pick(1);

// Aufgabenpriorität: Zeilen Auftreten 8–10, 6–7, 4–5, 2–3, Spalten Entdeckung 7–10, 5–6, 2–4, 1
const table = {9: ['HHHH', 'HHHH', 'HHHM', 'HMLL'], 7: ['HHHH', 'HHHM', 'HMMM', 'MMLL'], 4: ['HHMM', 'MMML', 'MLLL', 'LLLL'], 2: ['MMLL', 'LLLL', 'LLLL', 'LLLL']};
const priority = ([b, a, e]) => b === 1 || a === 1 ? 'L' : table[b > 8 ? 9 : b > 6 ? 7 : b > 3 ? 4 : 2][a > 7 ? 0 : a > 5 ? 1 : a > 3 ? 2 : 3][e > 6 ? 0 : e > 4 ? 1 : e > 1 ? 2 : 3];
const word = {H: ['Hoch', 'High'], M: ['Mittel', 'Medium'], L: ['Niedrig', 'Low']};
const inputs = ['#r-b', '#r-a', '#r-e'].map($), list = $('#risks');
let state = 'vor', at = 5;
list.innerHTML = data.fmea.map(f => `<li><button type="button"><span>${tr(f.fehler)}</span><span class="bae"></span><b></b></button></li>`).join('');
const rows = [...list.querySelectorAll('button')];
const rate = () => {
  const v = inputs.map(i => +i.value), p = priority(v), same = v.every((x, i) => x === data.fmea[at][state][i]);
  inputs.forEach((x, i) => { x.nextElementSibling.textContent = v[i]; });
  $('#ap').textContent = tr(word[p]); $('#ap').className = p;
  $('#ap-say').textContent = tr(['Aufgabenpriorität', 'Action priority']) + (same ? '' : tr([', eigene Bewertung', ', your own rating']));
};
const show = () => {
  const f = data.fmea[at];
  press(rows, rows[at]);
  data.fmea.forEach((x, i) => {
    const p = priority(x[state]);
    rows[i].querySelector('.bae').textContent = x[state].join(' · ');
    const tag = rows[i].querySelector('b'); tag.textContent = tr(word[p]); tag.className = p;
  });
  $('#risk-name').textContent = tr(f.fehler);
  $('#risk-say').textContent = state === 'vor' ? `${tr(['Folge', 'Effect'])}: ${tr(f.folge)}. ${tr(['Ursache', 'Cause'])}: ${tr(f.ursache)}.` : `${tr(['Maßnahme', 'Action'])}: ${tr(f.massnahme)}.`;
  inputs.forEach((x, i) => { x.value = f[state][i]; });
  rate();
};
rows.forEach((b, i) => b.addEventListener('click', () => {
  at = i; show();
  // Am Handy stehen die Einzelheiten über der Liste
  if (matchMedia('(max-width:1000px)').matches) panes[1].scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
}));
inputs.forEach(x => x.addEventListener('input', rate));
const box = $('#state');
box.innerHTML = [['Ohne Maßnahmen', 'Without actions'], ['Mit Maßnahmen', 'With actions']].map((n, i) => `<button type="button" aria-pressed="${!i}">${tr(n)}</button>`).join('');
[...box.children].forEach((b, i) => b.addEventListener('click', () => { press([...box.children], b); state = i ? 'nach' : 'vor'; show(); }));
show();
}
