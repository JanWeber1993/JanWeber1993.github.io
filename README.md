# JanWeber1993.github.io

Persönliche Webseite, statisch, ausgeliefert über GitHub Pages.

- Die vier Startseiten (`index.html`, `en/index.html`, `automotive/index.html`, `en/automotive/index.html`) nicht direkt ändern. Texte stehen in `quelle/de.vorlage` und `quelle/en.vorlage`.
- `{{offen||automotive}}` trennt in den Vorlagen die beiden Fassungen. Alles andere gilt für beide.
- Danach im Hauptordner `node quelle/bauen.mjs` ausführen. Nach Änderungen an CSS oder JS dort die Version hochzählen.
- Die Seiten unter `automotive/` sind nicht verlinkt und stehen auf `noindex`.
- Prüfplan und FMEA (Projekt 5): Daten nur in `assets/pruefplan-daten.js` ändern, danach `python3 quelle/pruefplan.py` ausführen, damit die Excel-Datei zum Herunterladen dazu passt.
