"""Erzeugt assets/pruefplan-fmea.xlsx aus assets/pruefplan-daten.js. Aufruf im Hauptordner: python3 quelle/pruefplan.py
Mit einem Dateinamen dahinter entsteht dort eine Arbeitsfassung mit zusätzlicher Spalte für eigene Begründungen.
Danach einmal in Excel oder LibreOffice neu berechnen und speichern, sonst fehlen die Formelwerte in Vorschauen."""
import json
import sys
from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as col
from openpyxl.worksheet.properties import PageSetupProperties
from openpyxl.worksheet.datavalidation import DataValidation

raw = open('assets/pruefplan-daten.js', encoding='utf8').read()
data = json.loads(raw[raw.index('= {') + 2:].rstrip().rstrip(';'))
de = lambda pair: pair[0]

work = sys.argv[1] if len(sys.argv) > 1 else None  # Zielpfad der Arbeitsfassung
FONT = 'Arial'
line = Side(style='thin', color='C9CFD7')
BOX = Border(left=line, right=line, top=line, bottom=line)
HEAD, INPUT, GAP = (PatternFill('solid', fgColor=c) for c in ('2C3646', 'FFF7C2', 'FBE3E6'))
wb = Workbook()


def sheet(name, title, sub, widths):
    ws = wb.create_sheet(name)
    ws.sheet_view.showGridLines = False
    ws['A1'], ws['A2'] = title, sub
    ws['A1'].font, ws['A2'].font = Font(name=FONT, size=15, bold=True), Font(name=FONT, size=10, color='4A525E')
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[col(i)].width = w
    ws.page_setup.orientation, ws.page_setup.paperSize, ws.page_setup.fitToHeight = 'landscape', 9, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    return ws


def put(ws, row, values, head=False, center=()):
    for i, v in enumerate(values, 1):
        c = ws.cell(row, i, v)
        c.border = BOX
        c.font = Font(name=FONT, size=10, bold=head, color='FFFFFF' if head else '0B0D12')
        c.alignment = Alignment(wrap_text=True, vertical='center' if head else 'top', horizontal='center' if i in center else None)
        if head:
            c.fill = HEAD


def height(ws, row, widths, values):
    lines = max(-(-len(str(v)) * 1.12 // w) for v, w in zip(values, widths) if v is not None and not str(v).startswith('='))
    ws.row_dimensions[row].height = 14 * max(1, lines) + 4


# Übersicht
ws = wb.active
ws.title = 'Übersicht'
ws.sheet_view.showGridLines = False
ws.page_setup.orientation, ws.page_setup.paperSize, ws.page_setup.fitToHeight = 'landscape', 9, 0
ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
ws.column_dimensions['A'].width = 28
ws.column_dimensions['B'].width = 100
ws['A1'] = 'Prüfplan und Prozess-FMEA für ein Ausgleichsstück'
ws['A1'].font = Font(name=FONT, size=15, bold=True)
rows = [
    ('Teil', 'Ausgleichsstück für eine Spannrolle, rechte Seite. 110 × 74 × 4 mm, Magnesiumlegierung, CNC-gefräst. Zeichnung aus der Technikerarbeit.'),
    ('Menge', '8 rechte Teile. Dazu kommen 8 linke mit eigener Kontur, für sie wäre der Prüfplan anzupassen.'),
    ('Einordnung', 'Lernprojekt, nachträglich mit KI-Unterstützung erstellt. Kein freigegebenes Dokument aus einer laufenden Fertigung.'),
    ('Annahmen', 'Funktion des Teils, Ausgangszustand, Fehlerfolgen und alle Bewertungen sind Annahmen. Aus den Projektunterlagen stammen Maße, Werkstoff, Stückzahl, Toleranzangabe „mH“ und die Spannkraft.'),
    ('Toleranzen', '„mH“ ist als Allgemeintoleranz nach ISO 2768-1:1989 (m) und ISO 2768-2:1989 (H) gelesen. Beide Teile sind inzwischen ersetzt (ISO 2768:2026 und ISO 22081:2021), eine neue Zeichnung bräuchte eine aktuelle Angabe.'),
    ('FMEA-Methode', 'Bedeutung, Auftreten und Entdeckung von 1 bis 10. Statt der früheren Risikoprioritätszahl wird die Aufgabenpriorität (AP) nach dem AIAG-VDA-Handbuch von 2019 bestimmt.'),
    ('Gelbe Felder', 'Bewertungen, die sich ändern lassen. Die Aufgabenpriorität rechnet sich danach selbst neu.'),
    ('Bei Abweichung', 'Teil sperren und kennzeichnen, Teile seit der letzten guten Messung nachprüfen, Ursache klären, erst dann weiterfertigen.'),
]
for r, pair in enumerate(rows, 3):
    put(ws, r, pair)
    ws.cell(r, 1).font = Font(name=FONT, size=10, bold=True)
    ws.row_dimensions[r].height = 32
r = 3 + len(rows) + 1
for label, f in (('Hohe Priorität vorher', 'H'), ('Mittlere Priorität vorher', 'M'), ('Niedrige Priorität vorher', 'L')):
    put(ws, r, (label, f'=COUNTIF(FMEA!L5:L{4 + len(data["fmea"])},"{f}")&" von {len(data["fmea"])}, mit Maßnahmen "&COUNTIF(FMEA!Q5:Q{4 + len(data["fmea"])},"{f}")'))
    r += 1

# Prüfplan
W = [5, 32, 10, 9, 9, 9, 9, 11, 36, 24, 52]
ws = sheet('Prüfplan', 'Prüfplan', 'Maße in mm. Grenzabmaße aus dem Blatt Toleranzen, Grenzen werden berechnet.', W)
put(ws, 4, ['Nr.', 'Merkmal', 'Maß', 'Nennmaß', 'Abmaß ±', 'min.', 'max.', 'Funktion', 'Prüfmittel und Vorgehen', 'Umfang', 'Begründung'], True)
r = 5
for m in data['plan']:
    for k, (sign, nominal, _) in enumerate(m['soll'] or [(None, None, None)]):
        first = k == 0
        vals = [m['nr'], de(m['name']), {'x': 'waagerecht', 'x1': 'links', 'x2': 'rechts', 'y': 'senkrecht', 'b': 'Breite', 't': 'Dicke', 'R': 'Radius'}.get(sign), nominal]
        vals += [f'=INDEX(Toleranzen!$C$5:$C$9,MATCH(D{r}-0.0001,Toleranzen!$A$5:$A$9,1))', f'=D{r}-E{r}', f'=D{r}+E{r}'] if nominal else [None, None, m.get('ebenheit')]
        if 'text' in m:
            vals[2] = de(m['text'])
        vals += ['ja' if m['funktion'] else 'nein', de(m['mittel']), de(data['umfang'][m['umfang']]), de(m['warum']) if first else 'wie oben']
        put(ws, r, vals, center=(1, 8))
        for c in 'DEFG':
            ws[f'{c}{r}'].number_format = '0.0'
        height(ws, r, W, vals[:2] + [None] + vals[3:])
        if 'text' in m:
            ws.merge_cells(f'C{r}:G{r}')
        r += 1
gap = data['luecke']
vals = ['?', de(gap['name']), 'senkrecht', 'fehlt', None, None, None, 'offen', 'nicht prüfbar', 'vor der Freigabe klären', de(gap['warum'])]
put(ws, r, vals, center=(1, 8))
height(ws, r, W, vals)
for c in range(1, len(W) + 1):
    ws.cell(r, c).fill = GAP
ws.freeze_panes = 'C5'
ws.print_title_rows = '4:4'

# FMEA
W = [6, 13, 24, 28, 28, 26, 5, 24, 5, 24, 5, 6, 34, 5, 5, 5, 6] + [36] * bool(work)
ws = sheet('FMEA', 'Prozess-FMEA', 'B = Bedeutung, A = Auftreten, E = Entdeckung, AP = Aufgabenpriorität (H hoch, M mittel, L niedrig). Werte nach der Maßnahme sind erwartet, nicht gemessen.', W)
put(ws, 4, ['ID', 'Schritt', 'Fehler', 'Folge', 'Ursache', 'Angenommener Ausgangszustand', 'B', 'warum B', 'A', 'warum A', 'E', 'AP', 'Maßnahme', 'B', 'A', 'E', 'AP'] + ['Warum so bewertet, in eigenen Worten'] * bool(work), True)


def ap(b, a, e):
    band = f'MATCH({b},{{1,2,4,7,9}},1)*5+MATCH({a},{{1,2,4,6,8}},1)-5'
    return f"=INDEX('AP-Tabelle'!$C$5:$F$29,{band},MATCH({e},{{1,2,5,7}},1))"


for r, f in enumerate(data['fmea'], 5):
    v, n, g = f['vor'], f['nach'], f['grund']
    vals = [f['id'], *(de(f[k]) for k in ('schritt', 'fehler', 'folge', 'ursache', 'heute')), v[0], g[0], v[1], g[1], v[2], ap(f'G{r}', f'I{r}', f'K{r}'), de(f['massnahme']), n[0], n[1], n[2], ap(f'N{r}', f'O{r}', f'P{r}')] + [None] * bool(work)
    put(ws, r, vals, center=(7, 9, 11, 12, 14, 15, 16, 17))
    height(ws, r, W, vals)
    for c in 'GIKNOP' + 'R' * bool(work):
        ws[f'{c}{r}'].fill = INPUT
    for c in 'LQ':
        ws[f'{c}{r}'].font = Font(name=FONT, size=10, bold=True)
last = 4 + len(data['fmea'])
dv = DataValidation(type='whole', operator='between', formula1='1', formula2='10', showErrorMessage=True, errorTitle='Bewertung', error='Bitte eine ganze Zahl von 1 bis 10 eintragen.')
ws.add_data_validation(dv)
for c in 'GIKNOP':
    dv.add(f'{c}5:{c}{last}')
for c in 'LQ':
    for letter, color in (('H', 'F4A6AF'), ('M', 'F6D98A'), ('L', 'BFE0C8')):
        ws.conditional_formatting.add(f'{c}5:{c}{last}', CellIsRule(operator='equal', formula=[f'"{letter}"'], fill=PatternFill('solid', bgColor=color)))
ws.freeze_panes = 'D5'
ws.print_title_rows = '4:4'

# Skalen, in eigenen Worten und nach den Stufen der AP-Tabelle gebündelt
W = [10, 42, 42, 42]
ws = sheet('Skalen', 'Bewertungsskalen', 'Vereinfacht und in eigenen Worten, für dieses Teil formuliert. Die Stufen entsprechen den Bereichen der AP-Tabelle.', W)
put(ws, 4, ['Wert', 'Bedeutung der Folge', 'Auftreten der Ursache', 'Entdeckung vor dem Einbau'], True)
for r, vals in enumerate([
    ('1', 'keine spürbare Folge', 'praktisch ausgeschlossen', 'Fehler wird sicher verhindert oder erkannt'),
    ('2–3', 'kleine Störung, kaum bemerkt', 'selten', 'Messung an jedem Teil mit geeignetem Prüfmittel (Entdeckung 2–4)'),
    ('4–6', 'Nacharbeit, Ausschuss oder eingeschränkte Funktion', 'gelegentlich (4–5) bis wiederholt (6–7)', 'Stichprobe oder Prüfung ohne Messwert (Entdeckung 5–6)'),
    ('7–8', 'Hauptfunktion fällt aus, Anlage kann stehen', 'häufig (ab 8)', 'Zufallsfund oder keine Prüfung (Entdeckung 7–10)'),
    ('9–10', 'Gefahr für Menschen oder Verstoß gegen Vorschriften', 'bei fast jedem Teil', 'nicht erkennbar'),
], 5):
    put(ws, r, vals, center=(1,))
    height(ws, r, W, vals)

# Aufgabenpriorität, aufsteigend sortiert, damit INDEX und MATCH greifen
ws = sheet('AP-Tabelle', 'Aufgabenpriorität', 'Logik nach AIAG & VDA FMEA-Handbuch, 2019. Spalten: Entdeckung.', [14, 14, 10, 10, 10, 10])
put(ws, 4, ['Bedeutung', 'Auftreten', '1', '2–4', '5–6', '7–10'], True, center=(3, 4, 5, 6))
grid = {'1': ['LLLL'] * 5, '2–3': ['LLLL', 'LLLL', 'LLLL', 'LLLL', 'LLMM'], '4–6': ['LLLL', 'LLLL', 'LLLM', 'LMMM', 'MMHH'],
        '7–8': ['LLLL', 'LLMM', 'MMMH', 'MHHH', 'HHHH'], '9–10': ['LLLL', 'LLMH', 'MHHH', 'HHHH', 'HHHH']}
r = 5
for b, block in grid.items():
    for a, letters in zip(('1', '2–3', '4–5', '6–7', '8–10'), block):
        put(ws, r, [b, a, *letters], center=(1, 2, 3, 4, 5, 6))
        r += 1

# Allgemeintoleranzen
ws = sheet('Toleranzen', 'Allgemeintoleranzen', 'Längenmaße nach ISO 2768-1:1989, Klasse m, in mm. Ebenheit nach ISO 2768-2:1989, Klasse H, über 100 bis 300 mm: 0,2 mm.', [12, 12, 16])
put(ws, 4, ['über', 'bis', 'Abmaß ±'], True)
for r, vals in enumerate([(0.5, 3, .1), (3, 6, .1), (6, 30, .2), (30, 120, .3), (120, 400, .5)], 5):
    put(ws, r, vals)

wb.save(work or 'assets/pruefplan-fmea.xlsx')
