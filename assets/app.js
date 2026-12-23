'use strict';
const en = document.documentElement.lang === 'en';
const tr = (de, english) => en ? english : de;
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const number = v => v.toFixed(1).replace('.', en ? '.' : ',');
const menu = $('#menu'), toggle = $('.navToggle');
function openMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => openMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) openMenu(false); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && menu.classList.contains('open')) {openMenu(false); toggle.focus();}
});
document.addEventListener('focusin', e => {if(!e.target.closest('header')) openMenu(false);});
const sections = all('nav a').map(a=>[a, $(a.hash)]).filter(pair=>pair[1]);
function activeSection(){
  const hit = sections.filter(([a,s])=>s.getBoundingClientRect().top<=135).pop();
  sections.forEach(([a])=>a.classList.toggle('active',a===hit?.[0]));
}
if ($('#about')) {
  activeSection(); window.addEventListener('scroll',activeSection,{passive:true});
} else if ($('.detail')) { $('nav a[href$="#projects"]').classList.add('active'); }
all('.langs a').forEach(a=>a.addEventListener('click',()=>{
  if(document.getElementById(location.hash.slice(1))) a.hash=location.hash;
}));
$('.copy').addEventListener('click', async () => {
  const addr = $('.email a');
  try {
    await navigator.clipboard.writeText(addr.textContent);
    $('#copied').textContent=tr('E-Mail-Adresse kopiert','Email address copied');
  } catch {
    const selection=window.getSelection();
    selection.removeAllRanges();
    const range=document.createRange();range.selectNodeContents(addr);selection.addRange(range);
    $('#copied').textContent=tr('Adresse markiert. Bitte kopieren.','Address selected. Please copy.');
  }
  setTimeout(()=>$('#copied').textContent='',3500);
});
if ($('#practice')) {
  function choose(name) {
    $('#gap').hidden=name!=='gap'; $('#visual').hidden=name!=='visual';
    all('.switch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===name)));
  }
  all('[data-case]').forEach(a=>a.addEventListener('click',event=>{
    choose(a.dataset.case);
    if(a.tagName==='A') {
      event.preventDefault();
      history.replaceState(null,'','#practice');
      const dest=window.matchMedia('(max-width: 800px)').matches ? $('#examples') : $('#practice');
      dest.scrollIntoView({block:'start'});
      $('.switch [aria-pressed=true]').focus({preventScroll:true});
    }
  }));
  function measure(){
    const n=Math.round(10*Number($('#reading').value)), v=n/10, ok=n>=30&&n<=40;
    const value=number(v)+' mm';
    $('#readout').textContent=value;$('.pointer b').textContent=value;
    $('#reading').setAttribute('aria-valuetext',value);
    $('.gauge').style.setProperty('--pos',(n-25)*5+'%');
    $('#verdict').textContent=ok?tr('i. O. · Innerhalb der Toleranz','Pass · Within tolerance'):tr('n. i. O. · Außerhalb der Toleranz','Fail · Outside tolerance');
    $('#gap .outcome').classList.toggle('warn',!ok);
    $('#reason').textContent=tr('Zulässig sind 3,0 bis 4,0 mm einschließlich der Grenzwerte.','The accepted range is 3.0 to 4.0 mm, including both limits.')+(ok?'':tr(' Abweichung dokumentieren.',' Record the deviation.'));
    if(en) all('.ticks span').forEach(el=>el.textContent=el.textContent.replace(',','.'));
  }
  $('#reading').addEventListener('input',measure);measure();
  all('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
    all('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('.feedback').textContent=b.dataset.answer==='1'
      ? tr('Art und Ort sind nachvollziehbar. Die Ursache bleibt offen.','This records the type and location. The cause remains open.')
      : tr('Der Kratzer ist sichtbar. Ein Werkzeug als Ursache wäre eine unbestätigte Annahme.','The scratch is visible. Attributing it to a tool would be an unverified assumption.');
  }));
}
if($('#case')){
  const notes=tr([
    ['„Tür links, Kratzer unter dem Griff. Länge nicht gemessen.“','Kratzer an der linken Tür unterhalb des Griffs.','Länge und Bearbeitungsstatus fehlen.','Eine Ursache oder eine abgeschlossene Reparatur lässt sich aus der Notiz nicht ableiten.'],
    ['„Fuge vorne 4,3 mm. Soll 3,0 bis 4,0 mm.“','Die Messung liegt 0,3 mm über der angegebenen Obergrenze.','Welches Bauteil und welcher Messpunkt sind gemeint?','Der Grenzwertvergleich folgt einer festen Regel. Die Zuordnung zum Messpunkt muss geprüft werden.'],
    ['„Stecker am Sensor nicht ganz drin? Noch mal prüfen.“','Sitz der Steckverbindung am Sensor unklar. Nachprüfung erforderlich.','Sensorposition und Ergebnis der Nachprüfung fehlen.','Der Verdacht bleibt als solcher erkennbar. Ein Fehler ist noch nicht bestätigt.']
  ],[
    ['“Left door, scratch below handle. Length not measured.”','Scratch on the left door below the handle.','Length and rework status are missing.','The note gives no basis for naming a cause or claiming a repair was completed.'],
    ['“Front gap 4.3 mm. Spec 3.0 to 4.0 mm.”','The reading exceeds the stated upper limit by 0.3 mm.','Which part and measurement point were used?','A fixed rule can compare limits. The measurement point still needs verification.'],
    ['“Sensor plug not fully seated? Check again.”','Sensor connector seating uncertain. Recheck required.','Sensor location and recheck outcome are missing.','The original uncertainty is preserved. No defect has been confirmed.']
  ]);
  function draft(){
    const [source,...items]=notes[$('#case').selectedIndex];
    $('#source').textContent=source;$('#draft').replaceChildren();
    items.forEach((v,i)=>{
      const h=document.createElement('strong'),p=document.createElement('p');
      h.textContent=tr(['Entwurf','Offene Angaben','Fachliche Prüfung'],['Draft','Missing information','Expert review'])[i];
      p.textContent=v;$('#draft').append(h,p);
    });
  }
  $('#case').addEventListener('change',draft);draft();
}
if($('#rate')){
  function estimate(rate,seconds){return Math.floor((8*3600-8*seconds)/120)*(1-rate/100);}
  const reference=estimate(3,60);
  function simulate(){
    const rate=Number($('#rate').value),seconds=Number($('#time').value);
    const count=estimate(rate,seconds), diff=count-reference;
    $('#rVal').textContent=rate+' %';$('#tVal').textContent=seconds+' s';
    $('#ref').textContent=number(reference);$('#alt').textContent=number(count);
    $('#refBar').style.width=reference/240*100+'%';$('#altBar').style.width=count/240*100+'%';
    $('#values').textContent=tr('Differenz ','Difference ')+(diff>0?'+':'')+number(diff)+' · FPY '+(100-rate)+' % · '+tr('Stillstand ','Downtime ')+(seconds*8/60)+' min';
  }
  ['#rate','#time'].forEach(s=>$(s).addEventListener('input',simulate));
  $('#reset').addEventListener('click',()=>{$('#rate').value=3;$('#time').value=60;simulate();});
  simulate();
}
if($('#duration')){
  function plan(){
    const n=Number($('#duration').value), both=Math.max(n,4);
    $('#days').textContent=n+(n===1?tr(' Tag',' day'):tr(' Tage',' days'));
    const times=[[0,2,true],[2,n,n>=4],[2,4,n<=4],[2+both,1,true]];
    all('.gantt li').forEach((el,i)=>{
      const [start,len,critical]=times[i]; el.style.setProperty('--start',(100*start/9)+'%');
      el.style.setProperty('--width',(100*len/9)+'%');el.dataset.days=len;
      el.classList.toggle('critical',critical);
      el.setAttribute('aria-label',el.textContent+' '+len+' d'+(critical?tr(', kritisch',', critical'):''));
    });
    $('#total').textContent=(both+3)+tr(' Arbeitstage insgesamt',' working days in total');
    $('#path').textContent=n===4?tr('Beide parallelen Vorgänge sind kritisch.','Both parallel tasks are critical.'):n>4?tr('Die Zeichnung bestimmt den Beginn der Layoutprüfung.','The drawing determines when the review can start.'):tr('Die Materialplanung braucht vier Tage. Eine schnellere Zeichnung verkürzt die Projektdauer hier nicht.','Materials planning takes four days. A faster drawing cannot shorten this schedule.');
  }
  $('#duration').addEventListener('input',plan);plan();
}


// The small script in <head> sets the palette before the first paint.
(() => {
  const page = document.documentElement;
  const toggle = $('.themeSwitch');
  const storageKey = 'jw.theme';
  const isFile = location.protocol === 'file:';
  const routes = all('a[href]').filter(a => {
    const href = a.getAttribute('href');
    return !href.startsWith('#') && a.pathname.endsWith('.html')
      && a.origin === location.origin && a.protocol === location.protocol;
  });
  const current = new URL(location.href);
  let forward = isFile || current.searchParams.has('theme');
  try { localStorage.getItem(storageKey); } catch { forward = true; }

  function apply(mode) {
    const dark = mode === 'dark';
    page.dataset.theme = mode;
    const label = dark ? tr('Hellen Modus aktivieren','Switch to light mode')
                       : tr('Dunklen Modus aktivieren','Switch to dark mode');
    toggle.title = label;
    toggle.setAttribute('aria-label',label);
    $('meta[name="theme-color"]').content = dark ? '#080f1c' : '#f1f6fc';
    if (forward) {
      // Local files may not share the same storage. Preserve the choice in links.
      routes.forEach(a => {
        const url = new URL(a.href);
        url.searchParams.set('theme',mode);
        a.href = url.href;
      });
    }
  }
  toggle.addEventListener('click', () => {
    const mode = page.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(storageKey,mode); } catch { forward = true; }
    if(forward) {
      try {
        const url = new URL(location.href);
        url.searchParams.set('theme',mode);
        history.replaceState(null,'',url.href);
      } catch {}
    }
    apply(mode);
  });
  window.addEventListener('storage',e=>{
    if(e.key===storageKey && !forward) apply(e.newValue==='light'?'light':'dark');
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted && !forward) {
      try { apply(localStorage.getItem(storageKey)==='light'?'light':'dark'); } catch {}
    }
  });
  apply(page.dataset.theme);
  toggle.hidden=false;
})();

// Werdegang: Stationen klappen weich auf, die Zeitachse zeigt den Zeitraum
if ($('.time')) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = all('.tl'), years = all('.yr'), btn = $('#tlAll');
  const span = c => [Number(c.dataset.from), Number(c.dataset.to)];
  const wanted = new Map(cards.map(c => [c, c.open]));
  function label() { btn.textContent = cards.every(c => wanted.get(c)) ? btn.dataset.close : btn.dataset.open; }
  function mark(card) {
    const [from, to] = card ? span(card) : [0, 0];
    years.forEach(y => { const n = Number(y.dataset.y); y.classList.toggle('on', n < to && n + 1 > from); y.classList.toggle('e', !!card && card.classList.contains('e')); });
    cards.forEach(c => { const [a, b] = span(c); c.classList.toggle('parallel', !!card && c !== card && a < to - .01 && b > from + .01); });
  }
  function setOpen(card, open) {
    if (wanted.get(card) === open) return;
    wanted.set(card, open); label();
    const body = card.querySelector('.more2');
    if (still) { card.open = open; return; }
    // Ab der aktuellen Hoehe weiterlaufen, auch wenn mitten in der Bewegung geklickt wird
    const now = card.open ? body.getBoundingClientRect().height : 0;
    body.getAnimations().forEach(run => run.cancel());
    card.open = true;
    const full = body.scrollHeight;
    card.classList.toggle('closing', !open);
    const run = body.animate(
      [{height: now + 'px', opacity: now / full}, {height: (open ? full : 0) + 'px', opacity: open ? 1 : 0}],
      {duration: 280, easing: 'ease-in-out', fill: 'forwards'});
    run.onfinish = () => { card.open = open; card.classList.remove('closing'); run.cancel(); };
  }
  cards.forEach(c => {
    c.querySelector('summary').addEventListener('click', e => { e.preventDefault(); setOpen(c, !wanted.get(c)); });
    c.addEventListener('mouseenter', () => mark(c));
    c.addEventListener('mouseleave', () => mark(null));
    c.addEventListener('focusin', () => mark(c));
    c.addEventListener('focusout', () => mark(null));
  });
  btn.addEventListener('click', () => { const open = !cards.every(c => wanted.get(c)); cards.forEach(c => setOpen(c, open)); });
  btn.hidden = false; label();
}
