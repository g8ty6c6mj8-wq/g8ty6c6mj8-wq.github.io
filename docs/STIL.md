# Gassenplan – Stil-Zettel

Feste Werte fürs Aussehen. Neue Teile der App halten sich daran; Abweichungen nur nach Rücksprache
mit Kadir Atak. Die Werte stehen als Variablen oben in `quelle/gassenplan.html` (`:root`).

## Farben

| Zweck | Hell | Dunkel | Variable |
|---|---|---|---|
| Auswahl, Hauptknopf (Gelb) | `#f2b705` | `#f5c22e` | `--mark` |
| Eintrag im Plan (blauer Rand) | `#2f86b8` | `#4aa3d6` | `--seam-line` |
| Zwischenplatz, Schilder (Grau) | `#e8ecf1` | `#2a333d` | `--tag` |
| Fehler, Löschen (Rot) | `#c0392b` | `#ef6b5b` | `--danger` |
| Erfolg (Grün) | `#2e9d57` | `#45b86e` | `--ok` |
| Schrift | `#17202a` | `#e8ebef` | `--ink` |
| Nebentext | `#5d6976` | `#9aa5b1` | `--muted` |
| Hintergrund / Karten | `#edf0f3` / `#ffffff` | `#11151a` / `#1b2128` | `--bg` / `--surface` |

Hinweise, die zum Handeln auffordern (z. B. „Bitte prüfen“, „kein Abgleich“): gelb hinterlegt.
Fehler, die Speichern verhindern: rote Schrift. Gelb nie für reine Deko.

## Schrift

- Schriften: **Barlow Condensed** (Nummern, Überschriften), **Barlow** (Text). Beide in der App eingebettet.
- Größen: Überschrift im Fenster 22–28, Knopf und Eingabe 15–16, Text 14, Kleingedrucktes 11–13.
- Eingabefelder immer mindestens **16** (sonst zoomt das iPhone beim Antippen).
- Im Plan nie kleiner als **11** vor dem Verkleinern; Modelle und Chargen nie abschneiden.

## Tippflächen und Abstände

- Alles, was man antippt: mindestens **44 × 44** Pixel Tippfläche (darf unsichtbar größer sein als das Bild).
- Löschen immer mit zwei getrennten Tipps; danach „Rückgängig“ anbieten.
- Abstände nur aus der Reihe **4 · 6 · 8 · 10 · 12 · 16** Pixel.
- Ecken: Knöpfe und Felder 10, Karten 14, Fenster oben 20.

## Abläufe

- Eingaben liegen nie hinter der Tastatur (Fenster rutschen hoch).
- Jede Speicher-Aktion bestätigt kurz oben („… eingetragen“).
- Texte in der App: Deutsch, einfach, ohne Technik. Räume: „Knorr-Ansicht“, „Versand Mechanik“, „Versand Fort-Knox“.

## Bekannte Abweichungen (Altbestand)

- Kleine Textknöpfe „Entfernen“ / „Verschieben“ im Gassen-Fenster sind etwa 30 Pixel hoch.
- Der freie Zwischenplatz („+“) ist in der Höhe auf 40 % einer Gasse begrenzt, damit die Gasse antippbar bleibt.
