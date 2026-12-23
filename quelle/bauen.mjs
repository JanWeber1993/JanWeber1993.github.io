// Erzeugt die vier Startseiten aus zwei Vorlagen. Aufruf im Hauptordner: node quelle/bauen.mjs
// {{offen||automotive}} trennt die beiden Fassungen, alles andere gilt für beide. {{w}} führt zum Hauptordner.
// Nach Änderungen an CSS oder JS die Version hochzählen.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const version = 18;
const pages = [
  ['de', 'index.html', 0, ''], ['de', 'automotive/index.html', 1, '../'],
  ['en', 'en/index.html', 0, '../'], ['en', 'en/automotive/index.html', 1, '../../'],
];
for (const [lang, file, side, up] of pages) {
  const html = readFileSync(`quelle/${lang}.vorlage`, 'utf8')
    .replaceAll('{{w}}', up).replaceAll('{{v}}', version)
    .replace(/\{\{(.*?)\|\|(.*?)\}\}/gs, (_, ...both) => both[side]);
  if (/\{\{|\}\}/.test(html)) throw new Error(`Offene Klammer in ${lang}.vorlage`);
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, html);
}
for (const file of ['impressum.html', 'datenschutz.html', 'en/legal-notice.html', 'en/privacy.html']) {
  writeFileSync(file, readFileSync(file, 'utf8').replace(/\?v=\d+/g, `?v=${version}`));
}
