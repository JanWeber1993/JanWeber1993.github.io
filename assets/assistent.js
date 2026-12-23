'use strict';
// Assistent für Abweichungsmeldungen: feste Regeln, kein Sprachmodell. Der Text verlässt den Browser nicht.
// Jede Angabe muss wörtlich in der Notiz stehen. Was fehlt, bleibt leer und wird als offen angezeigt.
const lexikon = {
  de: {
    // Einheitlicher Begriff und die Schreibweisen, die dazu gehören
    fehler: [['Kratzer', 'kratzer|schrammen?|(?:ver|zer)kratzt'], ['Delle', 'dellen?|beulen?|eingedrückt|eindellung'], ['Riss', 'riss|risse|gerissen|eingerissen|haarriss'], ['Bruch', 'bruch|gebrochen|abgebrochen|zerbrochen'],
      ['Grat', 'grate?'], ['Rost', 'rost|rostig|korrosion|korrodiert'], ['Verschmutzung', 'schmutz|verschmutzt|verschmutzung|dreckig|flecke?n?'], ['Verfärbung', 'verfärbung|verfärbt'], ['Lackfehler', 'lackfehler|lackschaden|lackläufer|orangenhaut'], ['Einschluss', 'einschlu(?:ss|ß)|einschlüsse'],
      ['Verformung', 'verformt|verformung|verbogen|verzogen'], ['Undichtigkeit', 'undicht|undichtigkeit|leckt?|leckage'], ['Teil fehlt', 'fehlt|fehlen|fehlend'], ['Falsches Teil', 'falsch(?:e[srn]?)?'], ['Nicht richtig gesteckt', 'nicht (?:ganz |richtig )?(?:drin|gesteckt|eingerastet|eingesteckt)'], ['Verbindung lose', 'lose|locker'],
      ['Falsche Lage', 'verrutscht|verdreht|schief|versetzt'], ['Maß außer Toleranz', 'spaltma(?:ß|ss)|fuge|ma(?:ß|ss)abweichung|ebenheit|versatz'], ['Beschädigung', 'beschädigt|beschädigung|defekt|kaputt|abgeplatzt'], ['Matte Stelle', 'matt']],
    teile: 'gehäuse|deckel|abdeckung|klappe|haube|tür|wand|platte|blech|blende|rahmen|halter|halterung|griff|flansch|welle|lager|zahnrad|schraube|mutter|scheibe|bolzen|dichtung|dichtring|stecker|kabel|kabelbaum|sensor|schalter|display|platine|leitung|schlauch|ventil|pumpe|motor|lüfter|feder|rohr|glas|gewinde|bohrung|schweißnaht|etikett|kotflügel|stoßfänger|spiegel|leiste|verkleidung',
    plural: 'e[ns]?|n|s|er|ern', ort: 'links|rechts|vorne?|hinten|oben|unten|mitte|mittig|innen|außen|li\\.|re\\.', seite: '(?:linke|rechte|obere|untere|vordere|hintere)[rns]? (?:seite|ecke|kante)|an der kante|an der ecke',
    vor: 'unter|unterhalb|neben|hinter|über|oberhalb|zwischen', an: 'an|am|im|in|auf|bei', art: 'der|dem|den|des|die|das|einer|einem',
    soll: 'soll(?:wert)?|zulässig|erlaubt|toleranz|tol\\.|max\\.?|maximal|min\\.?|mindestens', bis: 'bis|-|–', hoch: 'max', tief: 'min',
    status: 'teil gesperrt|gesperrt|noch offen|offen|(?:bitte )?(?:noch ?mal|erneut) (?:prüfen|anschauen|messen)|nachprüfen|nacharbeit(?:en)? (?:nötig|erforderlich|offen)|nachgearbeitet|nachgelötet|ausgetauscht|getauscht|ersetzt|repariert|behoben|erledigt|gereinigt|poliert|ausschuss|ausgeschleust|verschrottet|freigegeben',
    nein: 'kein|keine|keinen|ohne', vage: '\\?|vermutlich|evtl\\.?|eventuell|vielleicht|wahrscheinlich|möglicherweise', grund: 'weil|wegen|durch|verursacht|ursache|wahrscheinlich beim|vermutlich beim',
    fuell: 'und|oder|aber|ist|sind|ca|etwa|circa|nicht|gemessen|länge|größe|breite|teil|lang|breit|groß|noch|mal|der|die|das|dem|den|am|an|im|in|auf|bei|mit|hat|wurde|von|zu',
  },
  en: {
    fehler: [['Scratch', 'scratch(?:es|ed)?'], ['Dent', 'dents?|dented'], ['Crack', 'cracks?|cracked'], ['Breakage', 'broken|snapped'], ['Burr', 'burrs?'], ['Rust', 'rust|rusty|corrosion|corroded'], ['Contamination', 'dirt|dirty|stains?|stained|contaminated'], ['Discolouration', 'discolou?red|discolou?ration'], ['Paint defect', 'paint defect|paint run|orange peel'], ['Inclusion', 'inclusions?'],
      ['Deformation', 'bent|warped|deformed'], ['Leak', 'leak(?:s|ing|age)?'], ['Part missing', 'missing'], ['Wrong part', 'wrong'], ['Not fully connected', 'not (?:fully |quite |properly )?(?:in|connected|plugged in|seated|engaged)'], ['Loose connection', 'loose'], ['Wrong position', 'crooked|misaligned|twisted|slipped'], ['Dimension out of tolerance', 'gap|flushness|flatness|offset'], ['Damage', 'damaged?|defective|chipped'], ['Matt spot', 'matt']],
    teile: 'housing|cover|lid|flap|bonnet|door|wall|plate|panel|trim|frame|bracket|holder|handle|flange|shaft|bearing|gear|screw|bolt|nut|washer|seal|gasket|connector|plug|cable|harness|sensor|switch|display|board|hose|valve|pump|motor|fan|spring|pipe|glass|thread|bore|weld|label|wing|bumper|mirror',
    plural: 's|es', ort: 'left|right|front|rear|back|top|bottom|centre|center|middle|inside|outside', seite: '(?:left|right|upper|lower|front|rear)(?:-hand)? (?:side|corner|edge)|at the edge|at the corner',
    vor: 'below|under|beneath|next to|beside|behind|above|between', an: 'at|on|in|of', art: 'the|a|an',
    soll: 'target|allowed|permitted|tolerance|tol\\.|max\\.?|maximum|min\\.?|minimum', bis: 'to|-|–', hoch: 'max', tief: 'min',
    status: 'part blocked|blocked|on hold|still open|open|(?:please )?(?:re-?check|check again|measure again)|rework (?:needed|required|open)|reworked|replaced|repaired|fixed|done|cleaned|polished|scrapped|released',
    nein: 'no|without', vage: '\\?|probably|possibly|perhaps|maybe|might', grund: 'because|due to|caused|cause',
    fuell: 'and|or|but|is|are|about|approx|not|measured|length|size|width|part|long|wide|the|a|an|at|on|in|of|with|has|was|to|from|still',
  },
};
function lesen(text, sprache = 'de') {
  const w = lexikon[sprache], rand = '(?<![\\p{L}\\d])', ende = '(?![\\p{L}\\d])';
  const frei = [...text].map(() => true), klein = text.toLowerCase();
  const suche = (muster, prüfe = () => true) => {
    for (const m of klein.matchAll(new RegExp(muster, 'gu'))) if (m[0].trim() && frei.slice(m.index, m.index + m[0].length).every(Boolean) && prüfe(m)) return {von: m.index, bis: m.index + m[0].length};
    return null;
  };
  const nimm = t => { if (t) for (let i = t.von; i < t.bis; i++) frei[i] = false; return t; };
  const wort = t => t && text.slice(t.von, t.bis).trim();
  const zahl = '[+-]?\\d+(?:[.,]\\d+)?', einheit = '(?:mm|cm|µm|nm|°c|°|%|bar|kg|g|n|v|a)' + ende;
  const f = {fehler: null, bauteil: null, lage: null, mass: null, soll: null, status: null};

  const soll = nimm(suche(`${rand}(?:${w.soll}):?\\s*${zahl}\\s*(?:${einheit})?(?:\\s*(?:${w.bis})\\s*${zahl})?\\s*(?:${einheit})?(?:\\s*±\\s*${zahl})?\\s*(?:${einheit})?`));
  const mass = nimm(suche(`${rand}${zahl}\\s*${einheit}`));
  const status = nimm(suche(`${rand}(?:${w.status})${ende}`));
  // Verneinte Fehler zählen nicht: „kein Kratzer“
  const verneint = m => !new RegExp(`${rand}(?:${w.nein})\\s+$`, 'u').test(klein.slice(0, m.index));
  let art = null, fehler = null;
  for (const [name, formen] of w.fehler) {
    const t = suche(`${rand}(?:${formen})${ende}`, verneint);
    if (t && (!fehler || t.von < fehler.von)) { fehler = t; art = name; }
  }
  nimm(fehler);
  // Bauteil: auch zusammengesetzte Wörter wie „Seitenwand“. Nach „unter“ oder „neben“ ist es eine Ortsangabe.
  const teil = `${rand}\\p{L}*(?:${w.teile})(?:${w.plural})?${ende}`, davor = (vor, m) => new RegExp(`${rand}(?:${vor})\\s+(?:(?:${w.art})\\s+)?$`, 'u').test(klein.slice(0, m.index));
  const bauteil = nimm(suche(teil, m => !davor(w.vor + '|' + w.an, m)) || suche(teil, m => !davor(w.vor, m)));
  const stellen = [];
  for (const muster of [`${rand}(?:${w.vor}|${w.an})\\s+(?:(?:${w.art})\\s+)?\\p{L}*(?:${w.teile})(?:${w.plural})?${ende}`, `${rand}(?:${w.vor})\\s+(?:(?:${w.art})\\s+)?\\p{L}{3,}${ende}`, `${rand}(?:${w.seite})${ende}`, `${rand}(?:${w.ort})(?![\\p{L}\\d])`]) {
    for (let t; (t = nimm(suche(muster)));) stellen.push(t);
  }
  stellen.sort((a, b) => a.von - b.von);
  f.fehler = fehler && {wert: art, quelle: wort(fehler)};
  f.bauteil = bauteil && {wert: wort(bauteil), quelle: wort(bauteil)};
  f.lage = stellen.length ? {wert: stellen.map(wort).join(' '), quelle: stellen.map(wort).join(' ')} : null;
  for (const [name, t] of [['mass', mass], ['soll', soll], ['status', status]]) f[name] = t && {wert: wort(t), quelle: wort(t)};

  // Grenzwertvergleich nur bei gleicher Einheit
  let grenze = null;
  if (mass && soll) {
    const zahlen = s => [...s.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => +m[0].replace(',', '.')), eh = s => (s.toLowerCase().match(/(?:mm|cm|µm|nm|°c|°|%|bar|kg|g|n|v|a)(?!\p{L})/u) || [])[0];
    const ist = zahlen(f.mass.wert)[0], z = zahlen(f.soll.wert), s = f.soll.wert.toLowerCase();
    const [min, max] = s.includes('±') ? z.length > 1 ? [z[0] - z[1], z[0] + z[1]] : [] : s.startsWith(w.hoch) ? [-Infinity, z[0]] : s.startsWith(w.tief) ? [z[0], Infinity] : z.length > 1 ? z : [];
    if (min !== undefined && (!eh(s) || eh(s) === eh(f.mass.wert))) grenze = {ab: +(ist > max ? ist - max : ist < min ? ist - min : 0).toFixed(3), einheit: eh(f.mass.wert)};
  }
  const rest = [...text].map((c, i) => frei[i] ? c : ' ').join('').match(/[\p{L}\d][\p{L}\d.,]*[\p{L}\d]|\p{L}/gu) || [], fuell = new RegExp(`^(?:${w.fuell}|${w.vage})$`, 'iu');
  return {felder: f, grenze, verdacht: new RegExp(`(?:${w.vage})`, 'u').test(klein), ursache: new RegExp(`${rand}(?:${w.grund})${ende}`, 'u').test(klein), rest: rest.filter(r => !fuell.test(r))};
}
if (typeof module !== 'undefined') module.exports = {lesen};
else if (document.getElementById('a-note')) {
  const $ = s => document.querySelector(s), en = document.documentElement.lang === 'en', tr = (de, eng) => en ? eng : de;
  const auto = document.documentElement.dataset.fassung === 'auto', sprache = en ? 'en' : 'de';
  const namen = tr({fehler: 'Fehler', bauteil: 'Bauteil', lage: 'Stelle', mass: 'Maß', soll: 'Sollwert', status: 'Status'}, {fehler: 'Defect', bauteil: 'Part', lage: 'Position', mass: 'Size', soll: 'Limit', status: 'Status'});
  const beispiele = tr([['Kratzer', auto ? 'Kratzer Tür links' : 'Kratzer Deckel links'], ['Spaltmaß', 'Fuge vorne 4,3 mm. Soll 3,0 bis 4,0 mm.'], ['Stecker', 'Stecker am Sensor nicht ganz drin? Noch mal prüfen.'], ['Schraube', 'Schraube fehlt am Halter hinten rechts, ersetzt']],
    [['Scratch', auto ? 'Scratch door left' : 'Scratch cover left'], ['Gap', 'Gap front 4.3 mm. Target 3.0 to 4.0 mm.'], ['Connector', 'Connector at the sensor not fully in? Check again.'], ['Screw', 'Screw missing at the bracket rear right, replaced']]);
  const notiz = $('#a-note'), liste = $('#a-fields'), meldung = $('#a-msg'), hinweise = $('#a-hints'), frei = $('#a-ok'), kopie = $('#a-copy'), beleg = $('#a-log');
  const el = (tag, text, klasse) => { const e = document.createElement(tag); if (text) e.textContent = text; if (klasse) e.className = klasse; return e; };
  const felder = {}, gross = (k, s) => k === 'lage' ? s : s.charAt(0).toUpperCase() + s.slice(1);
  let vorschlag;
  for (const [k, name] of Object.entries(namen)) {
    const zeile = el('div'), titel = el('label', name), feld = el('input'), marke = el('span');
    feld.id = 'a-' + k; feld.maxLength = 80; feld.autocomplete = 'off'; marke.id = 'a-tag-' + k;
    titel.htmlFor = feld.id; feld.setAttribute('aria-describedby', marke.id);
    feld.addEventListener('input', zeigen);
    zeile.append(titel, feld, marke); liste.append(zeile);
    felder[k] = {zeile, feld, marke};
  }
  const wert = k => felder[k].feld.value.trim();
  const abstand = () => {
    if (!wert('mass') || !wert('soll')) return '';
    const g = lesen(`${wert('mass')}, ${wert('soll')}`, sprache).grenze || lesen(`${wert('mass')}, ${tr('Soll', 'Target')} ${wert('soll')}`, sprache).grenze;
    if (!g) return '';
    const n = String(Math.abs(g.ab)), betrag = `${en ? n : n.replace('.', ',')} ${g.einheit}`;
    return !g.ab ? tr('innerhalb der Grenzen', 'within limits') : g.ab > 0 ? tr(`${betrag} über der Obergrenze`, `${betrag} above the upper limit`) : tr(`${betrag} unter der Untergrenze`, `${betrag} below the lower limit`);
  };
  function zeigen() {
    const fehlt = [];
    for (const [k, {zeile, feld, marke}] of Object.entries(felder)) {
      const alt = vorschlag.felder[k], neu = wert(k), leer = !neu;
      if (leer && k !== 'soll') fehlt.push(namen[k]);
      zeile.classList.toggle('miss', leer && k !== 'soll');
      feld.placeholder = k === 'soll' ? tr('falls bekannt', 'if known') : tr('fehlt in der Notiz', 'not in the note');
      marke.textContent = leer ? (k === 'soll' ? '' : tr('fehlt', 'missing')) : !alt ? tr('ergänzt', 'added') : neu !== gross(k, alt.wert) ? tr('geändert', 'edited') : alt.wert.toLowerCase() !== alt.quelle.toLowerCase() ? tr(`aus „${alt.quelle}“`, `from “${alt.quelle}”`) : tr('aus der Notiz', 'from the note');
    }
    const offen = tr('nicht angegeben', 'not stated'), ab = abstand(), ort = [wert('bauteil') || tr('Bauteil ' + offen, 'Part ' + offen), wert('lage')].filter(Boolean).join(', ');
    const mass = [wert('mass') || offen, [wert('soll'), ab].filter(Boolean).join(', ')].filter(Boolean);
    meldung.textContent = `${ort}: ${wert('fehler') || tr('Fehler ' + offen, 'defect ' + offen)}\n${namen.mass}: ${mass[0]}${mass[1] ? ` (${mass[1]})` : ''}\n${namen.status}: ${wert('status') || offen}` + (fehlt.length ? `\n${tr('Noch offen', 'Still open')}: ${fehlt.join(', ')}` : '');
    hinweise.replaceChildren(...[
      vorschlag.verdacht && tr('Die Notiz klingt nach einem Verdacht. Vor der Freigabe am Teil prüfen.', 'The note sounds like a suspicion. Check the part before approving.'),
      vorschlag.ursache && tr('Die Notiz nennt eine Ursache. Sie kommt nicht in die Meldung, solange sie nicht belegt ist.', 'The note mentions a cause. It stays out of the report until it is confirmed.'),
      vorschlag.rest.length && tr('Nicht zugeordnet: ', 'Not assigned: ') + vorschlag.rest.join(', ') + tr('. Bitte selbst eintragen.', '. Please enter it yourself.'),
    ].filter(Boolean).map(t => el('li', t)));
    frei.disabled = !wert('fehler') || !wert('bauteil');
    $('#a-need').hidden = !frei.disabled;
    frei.hidden = false; kopie.hidden = beleg.hidden = true;
  }
  function neu() {
    vorschlag = lesen(notiz.value, sprache);
    for (const [k, {feld}] of Object.entries(felder)) feld.value = vorschlag.felder[k] ? gross(k, vorschlag.felder[k].wert) : '';
    zeigen();
  }
  const knoepfe = beispiele.map(([name, text]) => { const b = el('button', name); b.type = 'button'; b.addEventListener('click', () => { notiz.value = text; waehle(b); neu(); }); return b; });
  const waehle = b => knoepfe.forEach(k => k.setAttribute('aria-pressed', String(k === b)));
  $('#a-ex').append(...knoepfe);
  notiz.addEventListener('input', () => { waehle(null); neu(); });
  frei.addEventListener('click', () => {
    // Original, Vorschlag und Änderungen bleiben unterscheidbar
    const anders = Object.keys(namen).filter(k => wert(k) !== (vorschlag.felder[k] ? gross(k, vorschlag.felder[k].wert) : ''));
    beleg.replaceChildren(el('b', tr('Von Ihnen freigegeben', 'Approved by you')), el('span', tr(`Original: „${notiz.value.trim()}“`, `Original: “${notiz.value.trim()}”`)),
      el('span', anders.length ? tr('Von Hand geändert: ', 'Changed by hand: ') + anders.map(k => `${namen[k]} (${vorschlag.felder[k] ? gross(k, vorschlag.felder[k].wert) : tr('leer', 'empty')} → ${wert(k) || tr('leer', 'empty')})`).join(', ') : tr('Vorschlag unverändert übernommen', 'Suggestion accepted unchanged')));
    frei.hidden = true; kopie.hidden = beleg.hidden = false; kopie.focus({preventScroll: true});
  });
  kopie.addEventListener('click', async () => {
    const text = kopie.textContent;
    try { await navigator.clipboard.writeText(meldung.textContent); kopie.textContent = tr('Kopiert', 'Copied'); } catch { kopie.textContent = tr('Bitte von Hand kopieren', 'Please copy by hand'); }
    setTimeout(() => { kopie.textContent = text; }, 2500);
  });
  knoepfe[0].click();
}
